import http from 'node:http';
import {DatabaseSync} from 'node:sqlite';
import {mkdirSync,existsSync,statSync,createReadStream,writeFileSync,unlinkSync} from 'node:fs';
import {readFile} from 'node:fs/promises';
import {resolve,extname,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {randomUUID} from 'node:crypto';
import {InstagramBrowser} from './browser.mjs';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const port=Number(process.env.REELFLOW_PORT||4317),origin=`http://127.0.0.1:${port}`;
const storage=resolve(process.env.REELFLOW_DATA_DIR||resolve(root,'local-data'));
mkdirSync(resolve(storage,'videos'),{recursive:true});
const db=new DatabaseSync(resolve(storage,'studio.sqlite'));
db.exec('PRAGMA journal_mode=WAL; CREATE TABLE IF NOT EXISTS records(id TEXT PRIMARY KEY,kind TEXT NOT NULL,data TEXT NOT NULL,updated INTEGER NOT NULL);');
const list=k=>db.prepare('SELECT id,data FROM records WHERE kind=? ORDER BY updated DESC').all(k).map(x=>({...JSON.parse(x.data),id:x.id}));
const get=(k,id)=>{const r=db.prepare('SELECT data FROM records WHERE kind=? AND id=?').get(k,id);return r?{...JSON.parse(r.data),id}:null;};
const put=(k,r)=>{db.prepare('INSERT INTO records VALUES(?,?,?,?) ON CONFLICT(id) DO UPDATE SET data=excluded.data,updated=excluded.updated').run(r.id,k,JSON.stringify(r),Date.now());return r;};
const remove=(k,id)=>db.prepare('DELETE FROM records WHERE kind=? AND id=?').run(k,id);
const audit=message=>put('activity',{id:randomUUID(),message,at:new Date().toISOString()});
const browser=new InstagramBrowser(storage);
let workerBusy=false;
function validate(r){if(typeof r.title!=='string'||!r.title.trim()||r.title.length>180)throw Error('Title is required (180 characters maximum).');for(const k of ['caption','tags','message','filename'])if(r[k]!==undefined&&typeof r[k]!=='string')throw Error(`Invalid ${k}.`);if([r.caption,r.tags].filter(Boolean).join('\n\n').length>2200)throw Error('Caption and hashtags exceed 2,200 characters.');if((r.tags?.match(/#/g)||[]).length>30)throw Error('Use no more than 30 hashtags.');if(r.scheduledAt&&(!Number.isFinite(Date.parse(r.scheduledAt))||Date.parse(r.scheduledAt)<=Date.now()))throw Error('Schedule must be in the future.');if(r.assetId&&!get('asset',r.assetId))throw Error('Selected video not found.');if(r.scheduledAt&&!r.assetId)throw Error('Attach a video before scheduling a reel.');}
async function submit(id,reviewOnly=false){
 if(workerBusy)throw Error('An upload is already in progress.');
 const r=get('reel',id);if(!r)throw Error('Reel not found.');if(['published','processing'].includes(r.status))throw Error('Check Instagram before retrying this reel. Use the queue to confirm its result.');
 if(!r.assetId)throw Error('Attach a local video from your library first.');const asset=get('asset',r.assetId);if(!asset)throw Error('Video file not found.');
 workerBusy=true;
 try{if(!(await browser.status()).connected)throw Error('Open Instagram and finish login, then check the connection.');}catch(e){workerBusy=false;throw e;}
 put('reel',{...r,status:'processing',reviewReady:false,error:undefined});audit(`Uploading “${r.title}” in the Instagram browser.`);
 // Once Share is clicked, never retry automatically after an ambiguous result.
 (async()=>{try{const out=await browser.upload(r,resolve(storage,'videos',asset.id+asset.extension),()=>{put('reel',{...get('reel',id),status:'processing',progress:'Sharing reel on Instagram…',shareSubmittedAt:new Date().toISOString()});},{reviewOnly,onProgress:progress=>put('reel',{...get('reel',id),progress})});put('reel',{...get('reel',id),status:out.status,reviewReady:reviewOnly&&out.status==='draft',progress:undefined,error:out.status==='processing'?out.message:undefined});audit(`${out.status==='published'?'Published':out.status==='draft'?'Ready for review':'Needs verification'}: “${r.title}”. ${out.message}`);}catch(e){const message=e.message.replace(/\u001b\[[0-9;]*m/g,'').split('\nCall log:')[0];put('reel',{...get('reel',id),status:'failed',progress:undefined,error:message});audit(`Upload stopped for “${r.title}”: ${message}`);}finally{workerBusy=false;}})();
 return get('reel',id);
}
const json=(res,data,status=200)=>{res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});res.end(JSON.stringify(data));};
async function body(req,max=96*1024*1024){let size=0;const chunks=[];for await(const c of req){size+=c.length;if(size>max)throw Error('File too large. Maximum upload is 95 MB.');chunks.push(c);}return Buffer.concat(chunks);}
const server=http.createServer(async(req,res)=>{
 try{
  if(![`127.0.0.1:${port}`,`localhost:${port}`].includes(req.headers.host)){json(res,{error:'Local connections only.'},403);return;}
  const url=new URL(req.url,origin),path=url.pathname;
  if(!['GET','HEAD'].includes(req.method)&&req.headers.origin!==origin&&req.headers.origin!==`http://localhost:${port}`){json(res,{error:'Open this app locally to make changes.'},403);return;}
  if(path==='/api/bootstrap'){
   const state=await browser.status();json(res,{reels:list('reel'),assets:list('asset'),activity:list('activity').slice(0,60),account:state.connected?{username:state.username}:null,browser:state,config:{oauth:true,scheduler:true,mode:'browser',callback:'No API keys required. Uses a local Instagram browser session.'}});return;
  }
  if(path==='/api/instagram/connect'&&req.method==='POST'){json(res,await browser.open());return;}
  if(path==='/api/instagram/disconnect'&&req.method==='POST'){if(browser.context)await browser.context.close();json(res,{ok:true});return;}
  if(path==='/api/reels'&&req.method==='POST'){
   const b=JSON.parse((await body(req,1024*1024)).toString());validate(b);const r={...b,id:randomUUID(),title:b.title.trim(),status:b.scheduledAt?'scheduled':'draft',createdAt:new Date().toISOString()};put('reel',r);audit(`Saved “${r.title}” as ${r.status}.`);json(res,r,201);return;
  }
  if(path.startsWith('/api/reels/')){
   const [, , ,id,action]=path.split('/');const r=get('reel',id);if(!r){json(res,{error:'Reel not found.'},404);return;}
   if(action==='publish'&&req.method==='POST'){json(res,await submit(id));return;}
   if(action==='prepare'&&req.method==='POST'){json(res,await submit(id,true));return;}
   if(action==='resolve'&&req.method==='POST'){
    if(workerBusy)throw Error('Wait for the current upload to finish.');const b=JSON.parse((await body(req,10000)).toString());if(!['published','draft'].includes(b.status))throw Error('Choose published or draft.');put('reel',{...r,status:b.status,error:undefined,progress:undefined,scheduledAt:b.status==='draft'?'':r.scheduledAt,shareSubmittedAt:undefined});audit(`Manually marked “${r.title}” as ${b.status}.`);json(res,{ok:true});return;
   }
   if(req.method==='DELETE'){if(r.status==='processing')throw Error('Resolve the pending upload first.');remove('reel',id);audit(`Removed “${r.title}” from workspace.`);json(res,{ok:true});return;}
   if(req.method==='PATCH'){if(['published','processing'].includes(r.status))throw Error('Resolve this reel before editing.');const b=JSON.parse((await body(req,1024*1024)).toString()),n={...r,...Object.fromEntries(Object.entries(b).filter(([k])=>['title','caption','tags','message','assetId','filename','scheduledAt'].includes(k)))};validate(n);n.status=n.scheduledAt?'scheduled':'draft';n.error=undefined;n.reviewReady=false;put('reel',n);audit(`Updated “${n.title}”.`);json(res,n);return;}
  }
  if(path==='/api/assets'&&req.method==='POST'){
   const buffer=await body(req),request=new Request(origin,{method:'POST',headers:{'content-type':req.headers['content-type']||''},body:buffer});const form=await request.formData(),file=form.get('file');
   if(!(file instanceof File)||!file.size||file.size>95*1024*1024||!/^\.(mp4|mov|webm)$/i.test(extname(file.name)))throw Error('Choose MP4, MOV or WebM under 95 MB.');
   const a={id:randomUUID(),name:file.name,size:file.size,type:file.type||'video/mp4',extension:extname(file.name).toLowerCase(),createdAt:new Date().toISOString()};writeFileSync(resolve(storage,'videos',a.id+a.extension),Buffer.from(await file.arrayBuffer()));put('asset',a);audit(`Uploaded ${a.name}.`);json(res,a,201);return;
  }
  if(path.startsWith('/api/assets/')&&req.method==='DELETE'){
   const id=path.split('/').pop(),a=get('asset',id);if(!a)throw Error('Video not found.');if(list('reel').some(r=>r.assetId===id))throw Error('Remove reels using this video first.');unlinkSync(resolve(storage,'videos',a.id+a.extension));for(const suffix of ['.instagram.mp4','.instagram.mp4.tmp.mp4']){const cached=resolve(storage,'videos',a.id+suffix);if(existsSync(cached))unlinkSync(cached);}remove('asset',id);json(res,{ok:true});return;
  }
  if(path.startsWith('/api/media/')){
   const a=get('asset',path.split('/').pop());if(!a){json(res,{error:'Not found.'},404);return;}
   const file=resolve(storage,'videos',a.id+a.extension),size=statSync(file).size,range=req.headers.range;
   if(range){const match=range.match(/^bytes=(\d+)-(\d*)$/);if(!match){res.writeHead(416);res.end();return;}const start=Number(match[1]),end=match[2]?Math.min(Number(match[2]),size-1):size-1;if(start>=size||end<start){res.writeHead(416,{'Content-Range':`bytes */${size}`});res.end();return;}res.writeHead(206,{'Content-Type':a.type,'Accept-Ranges':'bytes','Content-Range':`bytes ${start}-${end}/${size}`,'Content-Length':end-start+1});createReadStream(file,{start,end}).pipe(res);}else{res.writeHead(200,{'Content-Type':a.type,'Content-Length':size,'Accept-Ranges':'bytes','Cache-Control':'private, max-age=60'});createReadStream(file).pipe(res);}return;
  }
  if(path.startsWith('/api/')){json(res,{error:'Endpoint not found.'},404);return;}
  const staticRoot=resolve(root,'dist-local'),wanted=resolve(staticRoot,'.'+decodeURIComponent(path));if(!wanted.startsWith(staticRoot+'/')&&!wanted.startsWith(staticRoot+'\\')&&wanted!==staticRoot){res.writeHead(403);res.end();return;}
  const file=existsSync(wanted)&&statSync(wanted).isFile()?wanted:resolve(staticRoot,'index.html');
  const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.png':'image/png'};
  res.writeHead(200,{'Content-Type':mime[extname(file)]||'application/octet-stream','X-Content-Type-Options':'nosniff','Referrer-Policy':'same-origin'});res.end(await readFile(file));
 }catch(e){json(res,{error:e.message||'Request failed.'},400);}
});
// Interrupted uploads require human verification; a restart must not duplicate them.
for(const r of list('reel'))if(r.status==='processing')put('reel',{...r,error:'The app restarted during an upload. Check Instagram, then mark the result in the queue.'});
const timer=setInterval(async()=>{if(workerBusy)return;const due=list('reel').filter(r=>r.status==='scheduled'&&r.scheduledAt&&Date.parse(r.scheduledAt)<=Date.now()).sort((a,b)=>Date.parse(a.scheduledAt)-Date.parse(b.scheduledAt));if(!due.length)return;try{if(!(await browser.status()).connected)return;await submit(due[0].id);}catch(e){audit(`Scheduler: ${e.message}`);}},30000);
server.listen(port,'127.0.0.1',()=>console.log(`Reelflow Studio is running at ${origin}\nNo API keys required. Keep this app and its Instagram browser running for scheduled posts.`));
process.on('SIGINT',()=>{clearInterval(timer);server.close();browser.context?.close().finally(()=>process.exit(0));if(!browser.context)process.exit(0);});
