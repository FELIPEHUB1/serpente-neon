'use strict';
const http=require('http'),fs=require('fs'),path=require('path'),crypto=require('crypto'),os=require('os');
const {WebSocketServer}=require('ws');
const SN=require('./www/core.js');
const cfg=JSON.parse(fs.readFileSync(path.join(__dirname,'config.json'),'utf8'));
const PORT=+process.env.PORT||cfg.port||3000;
const WWW=path.join(__dirname,'www');
const MIME={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css','.mp3':'audio/mpeg','.aac':'audio/aac','.opus':'audio/ogg','.webm':'audio/webm','.mp4':'video/mp4','.m4a':'audio/mp4','.ogg':'audio/ogg','.wav':'audio/wav','.png':'image/png','.json':'application/json'};
const MAXS=9e15;
function listMusic(){const seen=new Set(),l=[];
  for(const d of [path.join(WWW,'musicas'),path.join(__dirname,'musicas')]){try{for(const n of fs.readdirSync(d))if(/\.(mp3|mp4|m4a|ogg|wav|aac|opus|webm)$/i.test(n)&&!seen.has(n)){seen.add(n);l.push(n)}}catch(e){}}
  return l.sort((a,b)=>a.localeCompare(b,undefined,{numeric:true}))}
function serve(req,res,f){
  fs.stat(f,(e,st)=>{
    if(e||!st.isFile()){res.writeHead(404);return res.end('404')}
    const ext=path.extname(f).toLowerCase(),type=MIME[ext]||'application/octet-stream',cc=(ext==='.html'||ext==='.js')?{'Cache-Control':'no-cache'}:{};
    const r=req.headers.range;
    if(r){const m=/bytes=(\d*)-(\d*)/.exec(r);let a=m&&m[1]?+m[1]:0,b=m&&m[2]?+m[2]:st.size-1;b=Math.min(b,st.size-1);
      if(a>b){res.writeHead(416);return res.end()}
      res.writeHead(206,Object.assign({'Content-Type':type,'Accept-Ranges':'bytes','Content-Range':'bytes '+a+'-'+b+'/'+st.size,'Content-Length':b-a+1},cc));
      fs.createReadStream(f,{start:a,end:b}).pipe(res)}
    else{res.writeHead(200,Object.assign({'Content-Type':type,'Accept-Ranges':'bytes','Content-Length':st.size},cc));fs.createReadStream(f).pipe(res)}
  });
}
const server=http.createServer((req,res)=>{
  let u;try{u=decodeURIComponent((req.url||'/').split('?')[0])}catch(e){res.writeHead(400);return res.end()}
  if(u==='/musicas.json'){res.writeHead(200,{'Content-Type':'application/json','Cache-Control':'no-store'});return res.end(JSON.stringify(listMusic()))}
  if(u.startsWith('/musicas/')){const n=path.basename(u);let f=path.join(WWW,'musicas',n);if(!fs.existsSync(f))f=path.join(__dirname,'musicas',n);return serve(req,res,f)}
  if(u==='/')u='/index.html';
  const f=path.normalize(path.join(WWW,u));
  if(!f.startsWith(WWW+path.sep)){res.writeHead(403);return res.end()}
  serve(req,res,f);
});
const wss=new WebSocketServer({server,maxPayload:1024});
const world=new SN.World({});
for(let i=0;i<(cfg.bots||0);i++)world.add(world.nick(),{bot:1,score:SN.initScore()});
const players=new Set(),fails=new Map();
const okAcc=new Set(SN.ACCS),okSkin=new Set(SN.SKINS);
function checkPw(pw){
  if(typeof pw!=='string'||pw.length>64)return false;
  const a=Buffer.from(crypto.createHash('sha256').update(cfg.salt+pw).digest('hex')),b=Buffer.from(String(cfg.adminHash));
  return a.length===b.length&&crypto.timingSafeEqual(a,b);
}
wss.on('connection',(ws,req)=>{
  const ip=req.socket.remoteAddress,p={ws,s:null,adm:false,dead:false,tick:0,last:0};
  if(players.size>=(cfg.maxPlayers||30)){ws.close();return}
  players.add(p);
  const send=o=>{if(ws.readyState===1)ws.send(JSON.stringify(o))};
  ws.on('message',buf=>{
    let m;try{m=JSON.parse(buf.toString())}catch(e){return}
    if(!m||typeof m!=='object')return;
    if(m.t==='join'){
      if(p.s&&p.s.alive)return;
      if(p.s){const i=world.snakes.indexOf(p.s);if(i>=0)world.snakes.splice(i,1)}
      let name=String(m.name||'').replace(/[^\p{L}\p{N}_ .\-]/gu,'').trim().slice(0,14)||'Jogador';
      const hue=Math.max(0,Math.min(360,+m.hue||0)),acc=okAcc.has(m.acc)?m.acc:'';
      p.s=world.add(name,{hue,acc,skin:okSkin.has(m.skin)?m.skin:'solida',prot:180,spd:p.adm?(p.spd||1):1,god:p.adm?(p.god||0):0});p.dead=false;send({t:'hi',id:p.s.id});
    }else if(m.t==='i'){
      if(p.s&&p.s.alive){const a=+m.a;if(isFinite(a))p.s.want=a;p.s.boost=m.b?1:0}
    }else if(m.t==='adm'){
      const f=fails.get(ip)||{n:0,until:0},now=Date.now();
      if(f.until>now){send({t:'adm',ok:0});return}
      if(checkPw(m.pw)){p.adm=true;fails.delete(ip);if(p.s&&p.spd)p.s.spd=p.spd;if(p.s&&p.god)p.s.god=1;send({t:'adm',ok:1})}
      else{f.n++;if(f.n>=5){f.until=now+600000;f.n=0}fails.set(ip,f);send({t:'adm',ok:0})}
    }else if(m.t==='pts'){
      if(p.adm&&p.s&&p.s.alive){const v=Math.max(0,Math.min(MAXS,+m.v||0));p.s.score=Math.max(0,Math.min(MAXS,m.set?v:p.s.score+v))}
    }else if(m.t==='spd'){
      if(p.adm){p.spd=Math.max(.2,Math.min(10,+m.v||1));if(p.s)p.s.spd=p.spd}
    }else if(m.t==='god'){
      if(p.adm){p.god=m.v?1:0;if(p.s)p.s.god=p.god}
    }else if(m.t==='reset'){
      if(p.adm){world.snakes=[];world.orbs=[];world.fill();for(let i=0;i<(cfg.bots||0);i++)world.add(world.nick(),{bot:1,score:SN.initScore()});
        for(const q of players){if(q.s&&!q.dead&&q.send){q.s=world.add(q.s.name,{hue:q.s.hue,acc:q.s.acc,skin:q.s.skin,prot:180,spd:q.adm?(q.spd||1):1,god:q.adm?(q.god||0):0});q.send({t:'hi',id:q.s.id})}}}
    }
  });
  ws.on('close',()=>{players.delete(p);if(p.s){const i=world.snakes.indexOf(p.s);if(i>=0)world.snakes.splice(i,1)}});
  ws.on('error',()=>{});
  p.send=send;
});
let n=0;
setInterval(()=>{
  world.update(1.5);world.update(1.5);n++;
  const alive=world.snakes.filter(s=>s.alive);
  let lb=null,mm=null;
  if(n%10===0)lb=alive.slice().sort((a,b)=>b.score-a.score).slice(0,10);
  if(n%4===0)mm=alive.map(s=>[Math.round(s.hx),Math.round(s.hy),s.hue,Math.floor(s.score),s.id]);
  for(const p of players){
    if(!p.s||!p.send)continue;
    if(!p.s.alive){
      if(!p.dead){p.dead=true;p.send({t:'dead',score:Math.floor(p.s.score)});const i=world.snakes.indexOf(p.s);if(i>=0)world.snakes.splice(i,1)}
      continue;
    }
    const me=p.s,view=900+SN.rad(me)*40,msg={t:'s',me:[Math.round(me.hx),Math.round(me.hy),Math.floor(me.score)],sn:[],or:[]};
    for(const s of alive){
      if(Math.abs(s.hx-me.hx)>view+s.pts.length*SN.rad(s)*1.1||Math.abs(s.hy-me.hy)>view+s.pts.length*SN.rad(s)*1.1)continue;
      const st=s.pts.length>40?2:1,flat=[];
      for(let i=0;i<s.pts.length;i+=st){flat.push(Math.round(s.pts[i].x),Math.round(s.pts[i].y))}
      const last=s.pts[s.pts.length-1];if((s.pts.length-1)%st)flat.push(Math.round(last.x),Math.round(last.y));
      msg.sn.push([s.id,s.name,s.hue,s.acc,Math.floor(s.score),+s.ang.toFixed(2),s.boost&&s.score>8?1:0,s.prot>0?1:0,flat,s.skin,s.god?1:0]);
    }
    for(const o of world.orbs){if(Math.abs(o.x-me.hx)<view&&Math.abs(o.y-me.hy)<view)msg.or.push(Math.round(o.x),Math.round(o.y),Math.round(o.h/15)*15%360,+o.r.toFixed(1))}
    if(lb)msg.lb=lb.map(s=>[s.name,Math.floor(s.score),s===me?1:0]);
    if(mm)msg.mm=mm.map(a=>a.concat(a[4]===me.id?1:0));
    p.send(msg);
  }
},50);
server.listen(PORT,'0.0.0.0',()=>{
  console.log('\n Serpente Neon rodando na porta '+PORT);
  console.log(' Musicas encontradas: '+listMusic().length+(listMusic().length?'  ('+listMusic().join(', ')+')':'  (coloque arquivos em www/musicas)'));
  console.log(' Neste aparelho:  http://localhost:'+PORT);
  try{for(const l of Object.values(os.networkInterfaces()))for(const i of l)if(i.family==='IPv4'&&!i.internal)console.log(' Amigos na mesma rede Wi-Fi:  http://'+i.address+':'+PORT)}catch(e){console.log(' (veja o IP do Wi-Fi nas configuracoes do celular e use http://IP:'+PORT+')')}
  console.log(' Para parar: Ctrl+C\n');
});
