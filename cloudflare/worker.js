
import { contentTypes, extractDiscordInviteCode, mergeDiscordStats, normalizeDiscordStats, normalizeMinecraftStatus, publicSettings, unknownMinecraftStatus } from './helpers.js';
import { createInitialDatabase } from './seed.js';

const json=(v,s=200,x={})=>new Response(JSON.stringify(v),{status:s,headers:{'content-type':'application/json; charset=utf-8','cache-control':'no-store','x-content-type-options':'nosniff',...x}});
const fail=(m,s=400)=>json({message:m},s);
const id=()=>crypto.randomUUID();
const bytes=n=>crypto.getRandomValues(new Uint8Array(n));
const hex=b=>[...b].map(x=>x.toString(16).padStart(2,'0')).join('');
const b64=b=>btoa(String.fromCharCode(...b)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');

async function digest(t){
 return hex(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(t))));
}

async function passHash(p,s){
 const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(p),'PBKDF2',false,['deriveBits']);
 return hex(new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:new TextEncoder().encode(s),iterations:180000},k,256)));
}

async function passOk(p,s,h){
 if(!s||!h)return false;
 const a=await passHash(p,s);
 return a.length===h.length&&[...a].reduce((n,c,i)=>n|(c.charCodeAt(0)^h.charCodeAt(i)),0)===0;
}

async function settings(env){
 const r=await env.DB.prepare("SELECT value FROM meta WHERE key='settings'").first();
 if(r)return JSON.parse(r.value);
 const initial=createInitialDatabase();
 await env.DB.prepare("INSERT OR IGNORE INTO meta(key,value) VALUES('settings',?)").bind(JSON.stringify(initial.settings)).run();
 const seeded=await env.DB.prepare("SELECT value FROM meta WHERE key='seeded'").first();
 if(!seeded){
  for(const [type,items] of Object.entries(initial.content))
   for(const item of items)
    await env.DB.prepare('INSERT OR IGNORE INTO content(type,id,data,sort) VALUES(?,?,?,?)').bind(type,`${type}-${item.sort}`,JSON.stringify(item.data),item.sort).run();
  await env.DB.prepare("INSERT OR IGNORE INTO meta(key,value) VALUES('seeded','1')").run();
 }
 return initial.settings;
}

async function authData(env){
 const r=await env.DB.prepare("SELECT value FROM meta WHERE key='auth'").first();
 if(r)return JSON.parse(r.value);
 if(!env.ADMIN_PASSWORD||env.ADMIN_PASSWORD.length<10)throw Error('ADMIN_PASSWORD secret is missing or too short');
 const salt=b64(bytes(16));
 const a={salt,hash:await passHash(env.ADMIN_PASSWORD,salt)};
 await env.DB.prepare("INSERT OR IGNORE INTO meta(key,value) VALUES('auth',?)").bind(JSON.stringify(a)).run();
 return a;
}

async function session(request,env){
 const t=(request.headers.get('authorization')||'').replace(/^Bearer\s+/i,'').trim();
 if(!t)return null;
 const h=await digest(t);
 const r=await env.DB.prepare('SELECT expires_at FROM sessions WHERE token_hash=?').bind(h).first();
 if(!r||r.expires_at<Date.now())return null;
 await env.DB.prepare('UPDATE sessions SET expires_at=? WHERE token_hash=?').bind(Date.now()+43200000,h).run();
 return h;
}

async function fetchJson(u,h={}){
 const r=await fetch(u,{headers:{'User-Agent':'CubaneSite/1.0 (Minecraft addon site)','Accept':'application/json',...h},signal:AbortSignal.timeout(8000)});
 if(!r.ok)throw Error(`HTTP ${r.status}`);
 return r.json();
}

async function api(req,env,url){
 await settings(env);
 const p=url.pathname;

 if(req.method==='GET'&&p==='/api/health')
  return json({ok:true,service:'cubane-cloudflare'});

 if(req.method==='GET'&&p==='/api/settings'){
  const s=await settings(env);
  const t=await env.DB.prepare("SELECT value FROM meta WHERE key='discord_token'").first();
  return json(publicSettings({...s,discordBotToken:t?.value||''}));
 }

 if(req.method==='GET'&&p.startsWith('/api/content/')){
  const t=p.slice(13);
  if(!contentTypes.includes(t))return fail('Unknown content type.',404);
  const q=await env.DB.prepare('SELECT id,data,sort FROM content WHERE type=? ORDER BY sort').bind(t).all();
  let a=(q.results||[]).map(r=>({id:r.id,data:JSON.parse(r.data),sort:r.sort}));
  if(t==='update')a=a.filter(x=>x.data?.published!==false);
  return json(a);
 }

 if(req.method==='GET'&&p==='/api/status/minecraft'){
  const s=await settings(env),h=String(s.serverIp||'').trim(),port=String(s.serverPort||'').trim();
  if(!/^[A-Za-z0-9.:-]+$/.test(h)||!/^\d{1,5}$/.test(port))
   return json(unknownMinecraftStatus('Set a valid server address and port in Admin settings.'));
  try{
   return json(normalizeMinecraftStatus(await fetchJson(`https://api.mcsrvstat.us/bedrock/3/${encodeURIComponent(h)}:${encodeURIComponent(port)}`),'mcsrvstat.us'));
  }catch{
   return json(unknownMinecraftStatus('The status provider could not be reached. Please try again later.'));
  }
 }

 if(req.method==='GET'&&p==='/api/status/discord'){
  const s=await settings(env),code=extractDiscordInviteCode(s.discordInvite||''),guild=String(s.discordGuildId||'').trim();
  let stats=normalizeDiscordStats({},'discord-unavailable'),widget=null,notes=[];
  const token=(await env.DB.prepare("SELECT value FROM meta WHERE key='discord_token'").first())?.value||env.DISCORD_BOT_TOKEN;
  if(token&&guild&&/^\d{5,25}$/.test(guild)){
   try{
    stats=normalizeDiscordStats(await fetchJson(`https://discord.com/api/v10/guilds/${guild}?with_counts=true`,{Authorization:`Bot ${token}`}),'discord-bot');
   }catch{
    notes.push('Discord bot counts unavailable; check server ID and token.');
   }
  }
  if(stats.totalMembers===null&&code){
   try{
    stats=normalizeDiscordStats(await fetchJson(`https://discord.com/api/v10/invites/${encodeURIComponent(code)}?with_counts=true`),'discord-invite');
   }catch{
    notes.push('Discord invite counts are unavailable.');
   }
  }
  if(guild&&/^\d{5,25}$/.test(guild)){
   try{
    widget=await fetchJson(`https://discord.com/api/guilds/${guild}/widget.json`);
   }catch(e){
    if(/HTTP 403|HTTP 404/.test(e.message))widget=false;
   }
  }
  const v=mergeDiscordStats(stats,widget);
  v.notes=[...(v.notes||[]),...notes];
  return json(v);
 }

 if(!p.startsWith('/api/admin/'))return fail('API endpoint not found.',404);

 if(p==='/api/admin/login'&&req.method==='POST'){
  const ip=req.headers.get('cf-connecting-ip')||'unknown',now=Date.now();
  const lock=await env.DB.prepare('SELECT window_start,failures,lock_until FROM login_attempts WHERE ip=?').bind(ip).first();
  if(lock&&lock.lock_until>now)return fail('Too many failed attempts. Try again in 15 minutes.',429);
  const b=await req.json().catch(()=>({})),a=await authData(env);
  if(!await passOk(typeof b.password==='string'?b.password:'',a.salt,a.hash)){
   const recent=lock&&lock.window_start>now-900000?lock:{window_start:now,failures:0,lock_until:0};
   recent.failures++;
   if(recent.failures>=5)recent.lock_until=now+900000;
   await env.DB.prepare('INSERT OR REPLACE INTO login_attempts(ip,window_start,failures,lock_until) VALUES(?,?,?,?)').bind(ip,recent.window_start,recent.failures,recent.lock_until).run();
   return fail(recent.lock_until?'Too many failed attempts. Try again in 15 minutes.':'Incorrect password.',recent.lock_until?429:401);
  }
  await env.DB.prepare('DELETE FROM login_attempts WHERE ip=?').bind(ip).run();
  const t=b64(bytes(32));
  await env.DB.prepare('INSERT INTO sessions(token_hash,expires_at) VALUES(?,?)').bind(await digest(t),now+43200000).run();
  return json({token:t});
 }

 const sh=await session(req,env);
 if(!sh)return fail('Please sign in again.',401);

 if(p==='/api/admin/logout'&&req.method==='POST'){
  await env.DB.prepare('DELETE FROM sessions WHERE token_hash=?').bind(sh).run();
  return json({ok:true});
 }

 if(req.method==='GET'&&p.startsWith('/api/admin/content/')){
  const t=p.slice(19);
  if(!contentTypes.includes(t))return fail('Unknown content type.',404);
  const q=await env.DB.prepare('SELECT id,data,sort FROM content WHERE type=? ORDER BY sort').bind(t).all();
  return json((q.results||[]).map(r=>({id:r.id,data:JSON.parse(r.data),sort:r.sort})));
 }

 if(p==='/api/admin/settings'&&req.method==='PUT'){
  const b=await req.json(),s=await settings(env);
  const{discordBotToken,adminPassword,passwordHash,...safe}=b||{};
  const n={...s,...safe};
  await env.DB.prepare("INSERT OR REPLACE INTO meta(key,value) VALUES('settings',?)").bind(JSON.stringify(n)).run();
  return json(publicSettings(n));
 }

 if(p==='/api/admin/discord-token'&&req.method==='PUT'){
  const b=await req.json();
  if(typeof b.token!=='string'||b.token.length>500)return fail('Invalid Discord bot token.');
  await env.DB.prepare("INSERT OR REPLACE INTO meta(key,value) VALUES('discord_token',?)").bind(b.token.trim()).run();
  return json({configured:!!b.token.trim()});
 }

 if(p==='/api/admin/password'&&req.method==='POST'){
  const b=await req.json(),a=await authData(env);
  if(!await passOk(b.current||'',a.salt,a.hash))return fail('Current password is incorrect.',401);
  if(typeof b.next!=='string'||b.next.length<10||b.next.length>200)return fail('New password must be between 10 and 200 characters.');
  const salt=b64(bytes(16)),n={salt,hash:await passHash(b.next,salt)};
  await env.DB.prepare("INSERT OR REPLACE INTO meta(key,value) VALUES('auth',?)").bind(JSON.stringify(n)).run();
  await env.DB.prepare('DELETE FROM sessions').run();
  return json({ok:true});
 }

 const m=p.match(/^\/api\/admin\/content\/([a-z]+)(?:\/([A-Za-z0-9_-]+))?$/);
 if(m){
  const[,t,item]=m;
  if(!contentTypes.includes(t))return fail('Unknown content type.',404);
  if(req.method==='POST'&&!item){
   const b=await req.json();
   if(!b.data||typeof b.data!=='object'||Array.isArray(b.data))return fail('Content data is required.');
   const v={id:id(),data:b.data,sort:Number.isFinite(b.sort)?b.sort:0};
   await env.DB.prepare('INSERT INTO content(type,id,data,sort) VALUES(?,?,?,?)').bind(t,v.id,JSON.stringify(v.data),v.sort).run();
   return json(v,201);
  }
  if(req.method==='PUT'&&item){
   const b=await req.json(),old=await env.DB.prepare('SELECT id,data,sort FROM content WHERE type=? AND id=?').bind(t,item).first();
   if(!old)return fail('Content item not found.',404);
   const v={id:item,data:b.data&&typeof b.data==='object'?b.data:JSON.parse(old.data),sort:Number.isFinite(b.sort)?b.sort:old.sort};
   await env.DB.prepare('UPDATE content SET data=?,sort=? WHERE type=? AND id=?').bind(JSON.stringify(v.data),v.sort,t,item).run();
   return json(v);
  }
  if(req.method==='DELETE'&&item){
   const r=await env.DB.prepare('DELETE FROM content WHERE type=? AND id=?').bind(t,item).run();
   if(!r.meta.changes)return fail('Content item not found.',404);
   return json({ok:true});
  }
 }

 return fail('Admin endpoint not found.',404);
}

export default {
 async fetch(request,env){
  const u=new URL(request.url);
  const base={
   'X-Frame-Options':'SAMEORIGIN',
   'Referrer-Policy':'strict-origin-when-cross-origin',
   'Permissions-Policy':'camera=(), microphone=(), geolocation=()'
  };

  if(u.pathname.startsWith('/api/')){
   try{
    const r=await api(request,env,u),h=new Headers(r.headers);
    Object.entries(base).forEach(([k,v])=>h.set(k,v));
    return new Response(r.body,{status:r.status,headers:h});
   }catch{
    return json({message:'Internal server error.'},500,base);
   }
  }

  return env.ASSETS.fetch(request);
 }
};

