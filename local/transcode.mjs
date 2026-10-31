import {spawn} from 'node:child_process';
import {stat,rename,unlink} from 'node:fs/promises';
import {extname} from 'node:path';
function execute(command,args){return new Promise((resolve,reject)=>{let output='';const p=spawn(command,args,{windowsHide:true,stdio:['ignore','pipe','pipe']});p.stdout.on('data',b=>{output=(output+b).slice(-18000);});p.stderr.on('data',b=>{output=(output+b).slice(-18000);});p.on('error',e=>reject(Error(`Video conversion could not start. Install FFmpeg or make it available on PATH. ${e.code||''}`)));p.on('close',code=>code===0?resolve(output):reject(Error('Video conversion failed: '+output.slice(-1200))));});}
export async function prepareInstagramVideo(source){
 const target=source.replace(/\.[^.]+$/,'')+'.instagram.mp4';
 try{const [a,b]=await Promise.all([stat(source),stat(target)]);if(b.size>0&&b.mtimeMs>=a.mtimeMs)return target;}catch{}
 const probe=JSON.parse(await execute(process.env.FFPROBE_PATH||'ffprobe',['-v','error','-show_streams','-show_format','-of','json',source]));
 const video=probe.streams.find(s=>s.codec_type==='video');if(!video)throw Error('This file has no readable video stream.');
 const duration=Number(probe.format?.duration||video.duration||0);if(duration<3||duration>900)throw Error('Instagram reels must be between 3 seconds and 15 minutes.');
 const audio=probe.streams.some(s=>s.codec_type==='audio');
 const temp=target+'.tmp.mp4';
 try{
  await execute(process.env.FFMPEG_PATH||'ffmpeg',['-hide_banner','-loglevel','error','-y','-i',source,...(!audio?['-f','lavfi','-i','anullsrc=channel_layout=stereo:sample_rate=48000']:[]),'-map','0:v:0','-map',audio?'0:a:0':'1:a:0','-vf','scale=1080:1920:force_original_aspect_ratio=decrease:force_divisible_by=2,pad=1080:1920:(ow-iw)/2:(oh-ih)/2,setsar=1','-r','30','-c:v','libx264','-preset','fast','-crf','23','-pix_fmt','yuv420p','-profile:v','high','-level:v','4.1','-c:a','aac','-b:a','128k','-ar','48000','-ac','2','-movflags','+faststart','-shortest',temp]);
  const output=await stat(temp);if(!output.size||output.size>1024*1024*1024)throw Error('Converted video exceeds Instagram’s 1 GB limit.');
  await rename(temp,target);return target;
 }catch(e){await unlink(temp).catch(()=>{});throw e;}
}
