import test from 'node:test';
import assert from 'node:assert/strict';
import {InstagramBrowser} from '../local/browser.mjs';
function fixture({missingComposer=false,confirmation=false}={}){
 const calls=[];const share={or(){return this;},filter(){return this;},first(){return this;},async waitFor(){},async click(){calls.push('share');}};
 const composer={filter(){return this;},first(){return this;},async waitFor(){if(missingComposer)throw Error('Composer missing');},getByRole(){return share;}};
 const caption={async fill(value){calls.push(['caption',value]);},async evaluate(){calls.push('blur');},async isVisible(){return true;},async press(key){throw Error('Unexpected keypress: '+key);}};
 const page={getByRole(role){assert.equal(role,'dialog','Share must never be queried at page/feed scope');return composer;},getByText(){return {first(){return this;},async waitFor(){if(!confirmation)throw Error('No sharing confirmation');}};}};
 const b=new InstagramBrowser('.');b.page=page;b.context={};b.status=async()=>({connected:true});b.captionBox=()=>caption;
 return {b,caption,calls};
}
const reel={id:'r1',assetId:'a1',caption:'A caption',tags:'#test'};
test('review stops without sharing or global Escape',async()=>{const {b,caption,calls}=fixture();const out=await b.finishPost(reel,caption,()=>{throw Error('Review must not share');},{reviewOnly:true,onProgress(){}});assert.equal(out.status,'draft');assert.ok(!calls.includes('share'));assert.equal(b.preparedReel,'r1:a1');});
test('publish targets only the composer and waits for confirmation',async()=>{const {b,caption,calls}=fixture({confirmation:true});let notified=0;const out=await b.finishPost(reel,caption,()=>notified++,{reviewOnly:false,onProgress(){}});assert.equal(out.status,'published');assert.equal(notified,1);assert.equal(calls.filter(x=>x==='share').length,1);});
test('missing composer cannot fall through to a feed Share button',async()=>{const {b,caption,calls}=fixture({missingComposer:true});await assert.rejects(()=>b.finishPost(reel,caption,()=>{throw Error('Must not share');},{reviewOnly:false,onProgress(){}}),/Composer missing/);assert.ok(!calls.includes('share'));});
test('unconfirmed submission remains pending and is not automatically retried',async()=>{const {b,calls}=fixture();b.preparedReel='r1:a1';const out=await b.upload(reel,'unused',()=>{},{});assert.equal(out.status,'processing');assert.match(out.message,/avoid a duplicate/);assert.equal(calls.filter(x=>x==='share').length,1);});

test('successful sharing confirmation closes with Done',async()=>{
 const b=new InstagramBrowser('.');let closed=false;
 const confirmation={first(){return this;},async isVisible(){return true;},async waitFor(options){assert.equal(options.state,'hidden');assert.ok(closed);}};
 const done={or(){return this;},filter(){return this;},first(){return this;},async click(){closed=true;}};
 const dialog={filter(){return this;},first(){return this;},getByRole(role,options){assert.equal(options.name,'Done');return done;}};
 b.page={getByText(){return confirmation;},getByRole(role){assert.equal(role,'dialog');return dialog;},async goto(){throw Error('Unexpected fallback');}};
 assert.equal(await b.dismissSharedConfirmation(),true);assert.ok(closed);
});
test('cleanup does nothing without a sharing confirmation',async()=>{
 const b=new InstagramBrowser('.');b.page={getByText(){return {first(){return this;},async isVisible(){return false;}};},getByRole(){throw Error('Must not close an unshared composer');}};
 assert.equal(await b.dismissSharedConfirmation(),false);
});
test('cleanup error cannot undo a confirmed publication',async()=>{
 const {b,caption,calls}=fixture({confirmation:true});b.dismissSharedConfirmation=async()=>{throw Error('Cleanup unavailable');};const out=await b.finishPost(reel,caption,()=>{},{reviewOnly:false,onProgress(){}});assert.equal(out.status,'published');assert.equal(calls.filter(x=>x==='share').length,1);
});
