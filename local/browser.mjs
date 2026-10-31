import {chromium} from 'playwright';
import {resolve} from 'node:path';
import {existsSync} from 'node:fs';
import {prepareInstagramVideo} from './transcode.mjs';
export class InstagramBrowser {
 constructor(root){this.root=root;this.context=null;this.page=null;this.working=false;this.state={connected:false,username:'',message:'Open Instagram to log in. No developer or API keys needed.'};}
 async open(){
  if(this.context){try{this.page=this.page&&!this.page.isClosed()?this.page:await this.context.newPage();await this.page.bringToFront();return this.status();}catch{this.context=null;}}
  const chrome=[process.env.REELFLOW_BROWSER_PATH,'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome','/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge','C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].filter(Boolean).find(existsSync);
  this.context=await chromium.launchPersistentContext(resolve(this.root,'browser-profile'),{headless:false,chromiumSandbox:true,...(chrome?{executablePath:chrome}:{}),locale:'en-US',viewport:{width:1280,height:900},acceptDownloads:false});
  this.context.on('close',()=>{this.context=null;this.page=null;this.state={...this.state,connected:false,message:'Instagram browser closed. Open it again to resume publishing.'};});
  this.page=this.context.pages()[0]||await this.context.newPage();await this.page.goto('https://www.instagram.com/',{waitUntil:'domcontentloaded',timeout:60000});await this.page.bringToFront();return this.status();
 }
 async status(){
  if(!this.context||!this.page||this.page.isClosed())return this.state;
  if(this.working)return {...this.state,busy:true};
  try{
   const p=this.page;
   if(/challenge|two_factor|accounts\/login/.test(p.url())||await p.locator('input[name="username"]').count())return this.state={connected:false,username:'',message:'Finish login and any OTP or challenge directly in the Instagram browser.'};
   // Instagram's compact sidebar labels this link with the account's avatar
   // alt text instead of the word "Profile". Exclude feed/article avatars.
   const profile=p.getByRole('link',{name:/^Profile$|^[a-zA-Z0-9_.]+['’]s profile picture$/i})
    .and(p.locator('a[href]:not(main a):not(article a)'));
   const candidates=await profile.all();
   const authenticated=await p.getByRole('link',{name:/^Messages$|^New post$|^Create$/i}).count()>0;
   for(const candidate of candidates){
    if(!await candidate.isVisible().catch(()=>false))continue;
    const href=await candidate.getAttribute('href');
    const username=profileUsername(href,p.url());
    if(username&&authenticated)return this.state={connected:true,username,message:'Instagram browser session is ready.'};
   }
   if(this.state.connected&&await p.getByRole('dialog').count())return {...this.state,message:'Instagram is connected. A post is open for review in the browser.'};
   return this.state={connected:false,username:'',message:'Finish signing in, then open the Instagram home page and check connection.'};
  }catch{return {...this.state,message:'Waiting for Instagram. Check the browser and try again.'};}
 }
 async clickIfVisible(locator){if(await locator.first().isVisible().catch(()=>false)){await locator.first().click();return true;}return false;}
 captionBox(){return this.page.locator('[contenteditable="true"][role="textbox"],textarea[aria-label*="caption" i],[contenteditable="true"][aria-label*="caption" i]').filter({visible:true}).first();}
 async dismissSharedConfirmation(){
  const confirmation=this.page.getByText(/Your (reel|post) has been shared|Reel shared|Post shared/i).first();
  if(!await confirmation.isVisible().catch(()=>false))return false;
  const dialog=this.page.getByRole('dialog').filter({has:confirmation}).filter({visible:true}).first();
  const done=dialog.getByRole('button',{name:'Done',exact:true}).or(dialog.getByRole('link',{name:'Done',exact:true})).filter({visible:true}).first();
  try{await done.click({timeout:5000});await confirmation.waitFor({state:'hidden',timeout:5000});}
  catch{await this.page.goto('https://www.instagram.com/',{waitUntil:'domcontentloaded',timeout:30000});}
  return true;
 }
 async finishPost(reel,caption,onSharing,{reviewOnly,onProgress}){
  onProgress('Adding your caption and hashtags…');
  await caption.fill([reel.caption,reel.tags].filter(Boolean).join('\n\n'));
  // Escape can close Instagram's entire composer. Blur caption editing without
  // sending a global dismissal key, and never target feed Share buttons.
  await caption.evaluate(element=>element.blur());
  if(reviewOnly){this.preparedReel=`${reel.id}:${reel.assetId}`;return {status:'draft',message:'Review only: video and caption are ready in Instagram. Click Publish now in Reelflow to share.'};}
  const composer=this.page.getByRole('dialog').filter({has:caption}).filter({visible:true}).first();
  await composer.waitFor({state:'visible',timeout:10000});
  const share=composer.getByRole('button',{name:'Share',exact:true}).or(composer.getByRole('link',{name:'Share',exact:true})).filter({visible:true}).first();
  await share.waitFor({state:'visible',timeout:15000});
  onProgress('Sharing reel on Instagram…');onSharing();this.shareAttempted=true;
  await share.click();
  await this.page.getByText(/Your (reel|post) has been shared|Reel shared|Post shared/i).first().waitFor({state:'visible',timeout:120000});
  this.preparedReel=null;
  // Cleanup must never turn a confirmed publication into a retryable failure.
  await this.dismissSharedConfirmation().catch(()=>false);
  return {status:'published',message:'Instagram confirmed that the reel was shared.'};
 }
 async upload(reel,videoPath,onSharing,{reviewOnly=false,onProgress=()=>{}}={}){
  if(this.working)throw Error('Another reel is being uploaded.');
  if(!this.context)await this.open();
  const status=await this.status();if(!status.connected)throw Error(status.message);
  this.working=true;this.shareAttempted=false;
  try{
   if(!reviewOnly&&this.preparedReel===`${reel.id}:${reel.assetId}`&&await this.captionBox().isVisible().catch(()=>false)){
    return await this.finishPost(reel,this.captionBox(),onSharing,{reviewOnly,onProgress});
   }
   this.preparedReel=null;
   onProgress('Converting video to Instagram-compatible MP4…');
   const compatibleVideo=await prepareInstagramVideo(videoPath);
   onProgress('Opening Instagram’s upload form…');
   const p=this.page;await p.goto('https://www.instagram.com/',{waitUntil:'domcontentloaded',timeout:60000});
   await this.clickIfVisible(p.getByRole('button',{name:'Not Now',exact:true}));
   const create=p.getByRole('link',{name:/^Create$|^New post$/i}).or(p.getByRole('button',{name:/^Create$|^New post$/i}));
   if(!await this.clickIfVisible(create)){
    const icon=p.locator('svg[aria-label="New post"],svg[aria-label="Create"]');await icon.first().click({timeout:12000});
   }
   await this.clickIfVisible(p.getByRole('menuitem',{name:/^Post$/i}).or(p.getByRole('button',{name:/^Post$/i})));
   await p.locator('input[type="file"]').first().setInputFiles(compatibleVideo,{timeout:15000});
   onProgress('Uploading video to Instagram…');
   // Instagram may show the reels notice after a delayed video inspection.
   // Wait on all supported states instead of checking OK once too early.
   let caption=null;
   for(let step=0;step<10;step++){
    const rejected=p.getByText(/This file is not supported|File couldn.t be uploaded/i);
    const edit=p.locator('[contenteditable="true"][role="textbox"],textarea[aria-label*="caption" i],[contenteditable="true"][aria-label*="caption" i]');
    const next=p.getByRole('button',{name:'Next',exact:true}).or(p.getByRole('link',{name:'Next',exact:true}));
    const notice=p.getByRole('button',{name:'OK',exact:true});
    await edit.or(next).or(notice).or(rejected).filter({visible:true}).first().waitFor({state:'visible',timeout:60000});
    if(await rejected.first().isVisible().catch(()=>false))throw Error('Instagram rejected the converted video. Check the video in the browser; nothing was shared.');
    if(await notice.first().isVisible().catch(()=>false)){onProgress('Confirming Instagram’s reels notice…');await notice.first().click();continue;}
    if(await edit.first().isVisible().catch(()=>false)){caption=edit.first();break;}
    onProgress('Preparing the next upload step…');
    await next.filter({visible:true}).first().click();
    // Wait for this screen to transition before attempting another Next.
    await p.waitForLoadState('domcontentloaded');
   }
   if(!caption)throw Error('Instagram upload layout changed or video processing needs attention. Check the browser. Nothing was shared.');
   return await this.finishPost(reel,caption,onSharing,{reviewOnly,onProgress});
  }catch(e){
   if(this.shareAttempted)return {status:'processing',message:'Share was submitted but confirmation was not detected. Check Instagram before retrying to avoid a duplicate.'};
   throw e;
  }finally{this.working=false;}
 }
}
export function profileUsername(href,base='https://www.instagram.com/'){
 if(!href)return null;
 try{const u=new URL(href,base);if(!['www.instagram.com','instagram.com'].includes(u.hostname))return null;
 const match=u.pathname.match(/^\/([a-zA-Z0-9_.]+)\/?$/);if(!match)return null;
 if(['accounts','direct','explore','reels','p','stories','about','legal','developer','language'].includes(match[1].toLowerCase()))return null;
 return match[1];}catch{return null;}
}
