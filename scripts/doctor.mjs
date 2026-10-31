import {spawnSync} from 'node:child_process';
import {existsSync} from 'node:fs';
import {chromium} from 'playwright';
let failures=0;
const report=(ok,label,detail)=>{console.log(`${ok?'PASS':'FAIL'}  ${label}: ${detail}`);if(!ok)failures++;};
report(Number(process.versions.node.split('.')[0])>=24,'Node.js',process.version+' (24+ required)');
for(const [label,command] of [['FFmpeg',process.env.FFMPEG_PATH||'ffmpeg'],['FFprobe',process.env.FFPROBE_PATH||'ffprobe']]){
 const result=spawnSync(command,['-version'],{encoding:'utf8',windowsHide:true});report(result.status===0,label,result.status===0?(result.stdout||'').split(/\r?\n/)[0]:'Not found. Install it on PATH or export its executable path.');
}
const paths=[process.env.REELFLOW_BROWSER_PATH,'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome','/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge','C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',chromium.executablePath()].filter(Boolean);
const browser=paths.find(existsSync);report(!!browser,'Browser',browser||'Run npx playwright install chromium.');
if(process.platform==='linux')console.log('NOTE  Interactive login needs a graphical desktop; Kali is a community installation path.');
console.log('NOTE  This check does not log in, open Instagram, or certify live publishing.');
process.exitCode=failures?1:0;
