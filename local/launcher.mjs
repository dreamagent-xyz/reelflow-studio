import {spawn} from 'node:child_process';
import {resolve,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {mkdirSync,openSync} from 'node:fs';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..'),port=Number(process.env.REELFLOW_PORT||4317),url=`http://127.0.0.1:${port}/`;
async function ready(){try{return (await fetch(url+'api/bootstrap',{signal:AbortSignal.timeout(1500)})).ok;}catch{return false;}}
if(!await ready()){
 mkdirSync(resolve(root,'local-data'),{recursive:true});const log=openSync(resolve(root,'local-data/server.log'),'a');
 const child=spawn(process.execPath,[resolve(root,'local/server.mjs')],{cwd:root,detached:true,windowsHide:true,stdio:['ignore',log,log]});child.unref();
 for(let i=0;i<20&&!await ready();i++)await new Promise(r=>setTimeout(r,500));
}
if(!await ready()){console.error('Reelflow could not start. Check local-data/server.log.');process.exit(1);}
const command=process.platform==='win32'?'cmd.exe':process.platform==='darwin'?'open':'xdg-open';
const args=process.platform==='win32'?['/c','start','',url]:[url];
const opener=spawn(command,args,{windowsHide:true,detached:true,stdio:'ignore'});
opener.on('error',()=>console.log('Open this address in your browser: '+url));opener.unref();
console.log('Reelflow Studio is ready at '+url);
