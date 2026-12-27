// Cube Creatures : serveur de liaison Discord et YouTube (Node 20.6+, sans dépendance)
// Lancement : node --env-file=.env server.js   puis ouvrir BASE_URL
// .env : BASE_URL=http://localhost:3000
//        DISCORD_ID= DISCORD_SECRET= DISCORD_BOT_TOKEN= DISCORD_GUILD_ID=
//        GOOGLE_ID= GOOGLE_SECRET= SITE_KEY=
// Adresses de retour à déclarer : BASE_URL/callback/discord et BASE_URL/callback/youtube
const http=require('http'),fs=require('fs'),crypto=require('crypto'),path=require('path');
const E=process.env,BASE=E.BASE_URL||'http://localhost:3000',DB=path.join(__dirname,'data.json');
let db={};try{db=JSON.parse(fs.readFileSync(DB))}catch(e){if(e.code!=='ENOENT')throw e}
const save=()=>fs.writeFileSync(DB,JSON.stringify(db));
const P={
 discord:{id:E.DISCORD_ID,secret:E.DISCORD_SECRET,auth:'https://discord.com/oauth2/authorize',token:'https://discord.com/api/oauth2/token',scope:'identify',
  async who(h){const u=await get('https://discord.com/api/users/@me',h);let member=null;
   if(E.DISCORD_BOT_TOKEN&&E.DISCORD_GUILD_ID){const r=await fetch(`https://discord.com/api/guilds/${E.DISCORD_GUILD_ID}/members/${u.id}`,{headers:{Authorization:'Bot '+E.DISCORD_BOT_TOKEN}});member=r.ok?true:r.status===404?false:null}
   return{id:u.id,name:u.global_name||u.username,member}}},
 youtube:{id:E.GOOGLE_ID,secret:E.GOOGLE_SECRET,auth:'https://accounts.google.com/o/oauth2/v2/auth',token:'https://oauth2.googleapis.com/token',scope:'https://www.googleapis.com/auth/youtube.readonly',
  async who(h){const c=(await get('https://www.googleapis.com/youtube/v3/channels?part=snippet&mine=true',h)).items?.[0];if(!c)throw Error('Aucune chaîne YouTube sur ce compte');return{id:c.id,name:c.snippet.title}}}
};
async function get(url,headers){const r=await fetch(url,{headers});if(!r.ok)throw Error('API '+r.status);return r.json()}
const states=new Map();
/* invitations : le bot doit avoir la permission « Gérer le serveur » */
async function invites(id){if(!id||!E.DISCORD_BOT_TOKEN||!E.DISCORD_GUILD_ID)return null;
 const r=await fetch(`https://discord.com/api/guilds/${E.DISCORD_GUILD_ID}/invites`,{headers:{Authorization:'Bot '+E.DISCORD_BOT_TOKEN}});
 return r.ok?(await r.json()).filter(i=>i.inviter?.id===id).reduce((s,i)=>s+i.uses,0):null}
http.createServer(async(req,res)=>{
 const send=(code,body,type='text/plain; charset=utf-8',h={})=>{res.writeHead(code,{'Content-Type':type,...h});res.end(body)};
 try{
  const url=new URL(req.url,BASE);let sid=/(?:^|; )sid=([a-f0-9]{48})/.exec(req.headers.cookie||'')?.[1];
  if(!sid){sid=crypto.randomBytes(24).toString('hex');res.setHeader('Set-Cookie',`sid=${sid}; HttpOnly; SameSite=Lax; Path=/; Max-Age=31536000${BASE.startsWith('https')?'; Secure':''}`)}
  const key=crypto.createHash('sha256').update(sid).digest('hex');
  if(url.pathname==='/')return send(200,fs.readFileSync(path.join(__dirname,'cube-creatures.html')),'text/html; charset=utf-8');
  if(url.pathname==='/api/site/loyal'&&req.method==='POST'){
   const given=Buffer.from(req.headers.authorization||''),good=Buffer.from('Bearer '+(E.SITE_KEY||''));
   if(!E.SITE_KEY||given.length!==good.length||!crypto.timingSafeEqual(given,good))return send(403,'Refusé');
   let raw='';for await(const c of req){raw+=c;if(raw.length>1000)return send(413,'Trop long')}
   let b;try{b=JSON.parse(raw)}catch(e){return send(400,'JSON invalide')}
   if(!/^\d{5,25}$/.test(b.discordId))return send(400,'discordId invalide');
   db._loyal={...db._loyal,[b.discordId]:b.loyal===true};save();return send(204)}
  if(url.pathname==='/api/me')return send(200,JSON.stringify({...db[key],loyal:!!db._loyal?.[db[key]?.discord?.id],invites:await invites(db[key]?.discord?.id),ready:Object.fromEntries(Object.entries(P).map(([k,p])=>[k,!!(p.id&&p.secret)]))}),'application/json');
  const[,action,sub,name]=url.pathname.split('/');
  if(action==='api'&&sub==='unlink'&&P[name]&&req.method==='POST'){if(req.headers.origin!==new URL(BASE).origin)return send(403,'Origine refusée');delete db[key]?.[name];save();return send(204)}
  const p=P[sub];if(!p||!['auth','callback'].includes(action))return send(404,'Introuvable');
  if(!p.id||!p.secret)return send(503,'Clés non configurées');
  const redirect=`${BASE}/callback/${sub}`;
  if(action==='auth'){const state=crypto.randomBytes(24).toString('hex');states.set(state,{key,sub,until:Date.now()+600000});
   return send(302,'','text/plain',{Location:p.auth+'?'+new URLSearchParams({client_id:p.id,redirect_uri:redirect,response_type:'code',scope:p.scope,state})})}
  const s=states.get(url.searchParams.get('state'));states.delete(url.searchParams.get('state'));
  if(!s||s.key!==key||s.sub!==sub||s.until<Date.now())return send(400,'État OAuth invalide');
  if(!url.searchParams.get('code'))return send(302,'','text/plain',{Location:'/'});
  const t=await fetch(p.token,{method:'POST',body:new URLSearchParams({client_id:p.id,client_secret:p.secret,grant_type:'authorization_code',code:url.searchParams.get('code'),redirect_uri:redirect})});
  if(!t.ok)throw Error('Jeton refusé');
  const who=await p.who({Authorization:'Bearer '+(await t.json()).access_token});
  if(Object.entries(db).some(([k,v])=>k!==key&&v[sub]?.id===who.id))return send(409,'Ce compte est déjà lié à un autre profil');
  db[key]={...db[key],[sub]:who};save();send(302,'','text/plain',{Location:'/'});
 }catch(e){console.error(e.message);send(500,'Erreur : liaison impossible')}
}).listen(new URL(BASE).port||3000);
