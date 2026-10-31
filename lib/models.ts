export type Reel = { id: string; title: string; caption: string; tags: string; message: string; filename: string; assetId?: string; videoUrl?: string; scheduledAt?: string; status: 'draft'|'scheduled'|'processing'|'published'|'failed'; createdAt: string; error?: string; progress?: string; reviewReady?: boolean; containerId?: string; mediaId?: string; shareToFeed: boolean; };
export type Asset = { id: string; name: string; size: number; type: string; createdAt: string };
export function validateReel(r: Partial<Reel>) {
  if (!r.title?.trim()) throw Error('A title is required.');
  if (r.title.length > 180) throw Error('Title must be 180 characters or fewer.');
  if ([r.caption, r.tags].filter(Boolean).join('\n\n').length > 2200) throw Error('Caption and hashtags must be 2,200 characters or fewer.');
  if ((r.tags?.match(/#/g)||[]).length > 30) throw Error('Use no more than 30 hashtags.');
  if (r.videoUrl) { const u = new URL(r.videoUrl); if (u.protocol !== 'https:') throw Error('Video URL must use HTTPS.'); }
  if (r.scheduledAt && !Number.isFinite(Date.parse(r.scheduledAt))) throw Error('Invalid schedule date.');
}
export function parseSidecar(text: string): Partial<Reel> {
  try { const data = JSON.parse(text); return {title: data.title||'', caption: data.caption||data.description||'', tags: data.tags||'', message: data.message||''}; } catch {}
  const result: Record<string,string> = {}; let key='caption';
  for (const line of text.split(/\r?\n/)) {
    const m=line.match(/^(title|caption|description|tags|hashtags|message|short_message)\s*:\s*(.*)$/i);
    if(m){ key=({description:'caption',hashtags:'tags',short_message:'message'} as Record<string,string>)[m[1].toLowerCase()]||m[1].toLowerCase(); result[key]=m[2]; }
    else result[key]=(result[key]?result[key]+'\n':'')+line;
  }
  return result;
}
