(function(root){
'use strict';
const R=40000,ST=3,ORBS=96000,CELL=250,GN=Math.ceil(2*R/CELL)+3;
const rnd=(a,b)=>a+Math.random()*(b-a);
const segN=s=>Math.min(120,10+Math.floor(Math.sqrt(Math.max(0,s.score))*2.2));
const rad=s=>Math.min(330,8+Math.sqrt(Math.max(0,s.score))*.25);
const BR=["Lucas Almeida", "Mariana Costa", "João Pedro", "Beatriz Souza", "Gabriel Rocha", "Ana Clara", "Matheus Lima", "Larissa Mendes", "Pedro Henrique", "Juliana Alves", "Rafael Santos", "Camila Ribeiro", "Felipe Barbosa", "Fernanda Dias", "Thiago Martins", "Amanda Cardoso", "Bruno Nogueira", "Letícia Araújo", "Guilherme Pinto", "Isabela Freitas", "Vitor Gomes", "Bruna Moreira", "Rodrigo Teixeira", "Carolina Lopes", "Diego Ferreira", "Natália Castro", "Leonardo Duarte", "Gabriela Melo", "Eduardo Ramos", "Aline Batista", "Marcelo Vieira", "Patrícia Nunes", "André Monteiro", "Renata Correia", "Caio Machado", "Vanessa Campos", "Henrique Farias", "Tatiane Moura", "Gustavo Cunha", "Jéssica Barros", "Renan Siqueira", "Luana Pereira", "Vinícius Azevedo", "Priscila Rezende", "Murilo Fonseca", "Daniela Tavares", "Samuel Borges", "Bianca Cavalcanti", "Davi Lucas", "Sofia Andrade", "Arthur Miguel", "Helena Vasconcelos", "Enzo Gabriel", "Valentina Prado", "Lorenzo Brito", "Laura Medeiros", "Heitor Neves", "Manuela Soares", "Bernardo Peixoto", "Alice Magalhães", "Théo Carvalho", "Maria Eduarda", "Nicolas Reis", "Yasmin Coelho", "Kauê Oliveira", "Rafaela Lins", "Ryan Torres", "Giovana Sales", "Otávio Menezes", "Lívia Aragão", "Cauã Rangel", "Mirella Guedes", "Igor Falcão", "Evelyn Matos", "Wesley Paiva", "Joyce Lacerda", "Anderson Leal", "Michele Couto", "Jefferson Pires", "Rosana Xavier", "Cléber Arruda", "Simone Bezerra", "Wellington Maia", "Cíntia Franco", "Fábio Santana", "Luciana Brandão", "Rogério Viana", "Adriana Fontes", "Alex Sandro", "Sabrina Lemos", "Ricardo Pacheco", "Débora Salgado", "Márcio Bastos", "Kelly Cristina", "Douglas Ventura", "Tainá Esteves", "Jonas Barreto", "Poliana Cruz", "Mateus Viegas", "Raíssa Cordeiro", "Ítalo Mourão", "Núbia Furtado", "Lázaro Assis", "Elaine Marques", "Breno Sampaio", "Carla Vidal", "Hugo Braga", "Regiane Duarte", "Biel Santos", "Rafa Souza", "Dudu Lima", "Lari Rocha", "Gui Ferraz", "Thay Moraes", "Jão Silva", "Pedrinho Alves", "Nanda Reis", "Kaio Mello"];
function initScore(){const r=Math.random();if(r<.5)return 800+Math.floor(Math.random()*1700);if(r<.8)return 2500+Math.floor(Math.random()*7500);if(r<.95)return 10000+Math.floor(Math.random()*10000);return 20000+Math.floor(Math.random()*3000)}
function botScore(){const r=Math.random();if(r<.85)return 100+Math.floor(Math.random()*500);return 600+Math.floor(Math.random()*1400)}
const ACCS=['','oculos_redondo','oculos_3d','oculos_coracao','monoculo','detetive','viseira','bone','capacete','orelha_raposa','dreads','cabelo_loiro','cabelo_fogo','cabelo_preto','crista_verde','oculos_gato','oculos_hipnose','coroa','rena','unicornio','asa_anjo','asa_morcego','asa_dragao','orelha_urso','orelha_coelho','oculos_protecao','formatura','oculos_estrela','fone','bigode','punk','mascara_nariz','capa','oculos','laco','chifres'];
const SKINS=['solida','listras','zebra','brasil','arcoiris','fogo','gelo','doce','toxico','ouro'];
function layout(s){
  const k=rad(s)*1.1/ST,tr=s.tr,L=tr.length-1,n=segN(s),p=s.pts;
  while(p.length<n)p.push({x:0,y:0});while(p.length>n)p.pop();
  p[0].x=s.hx;p[0].y=s.hy;
  for(let i=1;i<n;i++){const q=tr[Math.max(0,L-Math.round(i*k))];p[i].x=q.x;p[i].y=q.y}
}
class World{
  constructor(on){this.snakes=[];this.orbs=[];this.id=1;this.f=0;this.on=on||{};this.cells=new Array(GN*GN);this.used=[];this.fill()}
  put(o){const cx=((o.x+R)/CELL|0)+1,cy=((o.y+R)/CELL|0)+1;if(cx<0||cy<0||cx>=GN||cy>=GN){o.k=-1;return}const i=cx*GN+cy;let a=this.cells[i];if(!a)a=this.cells[i]=[];o.k=i;o.j=a.length;a.push(o)}
  unput(o){if(o.k<0)return;const a=this.cells[o.k],l=a.pop();if(l!==o){a[o.j]=l;l.j=o.j}o.k=-1}
  kill(o){o.e=1;this.unput(o);const L=this.orbs.pop();if(L!==o){this.orbs[o.i]=L;L.i=o.i}}
  move(o,x,y){const cx=((x+R)/CELL|0)+1,cy=((y+R)/CELL|0)+1,i=(cx<0||cy<0||cx>=GN||cy>=GN)?-1:cx*GN+cy;if(i!==o.k){this.unput(o);o.x=x;o.y=y;this.put(o)}else{o.x=x;o.y=y}}
  fill(){while(this.orbs.length<ORBS){const a=rnd(0,6.28),d=Math.sqrt(Math.random())*(R-30),k=Math.random();let v,r;if(k<.66){v=1;r=rnd(2.8,3.8)}else if(k<.94){v=3;r=rnd(4.5,5.5)}else{v=8;r=rnd(7,9)}this.addOrb(Math.cos(a)*d,Math.sin(a)*d,Math.floor(rnd(0,360)),v,r)}}
  addOrb(x,y,h,v,r){const o={x,y,h,v,r,e:0,k:-1,j:0,i:this.orbs.length};this.orbs.push(o);this.put(o)}
  nick(){const used=new Set(this.snakes.map(s=>s.name)),free=BR.filter(n=>!used.has(n));if(free.length)return free[Math.floor(Math.random()*free.length)];return BR[Math.floor(Math.random()*BR.length)]+' '+(10+Math.floor(Math.random()*90))}
  botSpot(){
    const now=Date.now();
    if(!this.hot||now>this.hotT){const a=rnd(0,6.28),d=R*.35*Math.sqrt(Math.random());this.hot={x:Math.cos(a)*d,y:Math.sin(a)*d};this.hotT=now+180000}
    const k=Math.random(),a=rnd(0,6.28);let x,y;
    if(k<.5){const d=R*.2*Math.pow(Math.random(),1.5);x=Math.cos(a)*d;y=Math.sin(a)*d}
    else if(k<.85){const d=R*.08*Math.sqrt(Math.random());x=this.hot.x+Math.cos(a)*d;y=this.hot.y+Math.sin(a)*d}
    else{const d=Math.sqrt(Math.random())*(R-900);x=Math.cos(a)*d;y=Math.sin(a)*d}
    const m=Math.hypot(x,y);if(m>R-900){x*=(R-900)/m;y*=(R-900)/m}
    return{x,y}}
  safeSpot(){let best=null,bc=-1;
    for(let i=0;i<40;i++){const a=rnd(0,6.28),d=Math.sqrt(Math.random())*(R-900),x=Math.cos(a)*d,y=Math.sin(a)*d;let m=1e9;
      for(const o of this.snakes){if(!o.alive)continue;for(let j=0;j<o.pts.length;j+=2){const dx=x-o.pts[j].x,dy=y-o.pts[j].y,q=dx*dx+dy*dy;if(q<m)m=q}}
      const c=Math.sqrt(m);if(c>bc){bc=c;best={x,y}}if(c>900)return{x,y}}
    return best}
  add(name,o){
    o=o||{};
    const s={id:this.id++,name,bot:!!o.bot,score:o.score||0,hue:o.hue==null?Math.floor(rnd(0,360)):o.hue,
      acc:o.acc!=null?o.acc:(o.bot&&Math.random()<.45?ACCS[1+Math.floor(Math.random()*(ACCS.length-1))]:''),
      skin:o.skin||(o.bot&&Math.random()<.35?SKINS[1+Math.floor(Math.random()*(SKINS.length-1))]:'solida'),
      ang:0,want:0,pts:[],tr:[],boost:0,drain:0,alive:1,t:null,tk:0,aggr:Math.random()<.35,prot:o.prot||0,spd:o.spd||1,god:o.god?1:0};
    const pos=o.pos||(o.bot?this.botSpot():this.safeSpot());
    s.ang=pos.ang!=null?pos.ang:rnd(0,6.28);s.want=s.ang;s.hx=pos.x;s.hy=pos.y;
    const len=Math.ceil(segN(s)*rad(s)*1.1/ST)+6;
    for(let j=len;j>=0;j--)s.tr.push({x:pos.x-j*ST*Math.cos(s.ang),y:pos.y-j*ST*Math.sin(s.ang)});
    layout(s);this.snakes.push(s);return s}
  die(s,k){
    if(!s.alive)return;s.alive=0;
    const dv=Math.max(2,Math.floor(s.score*.7/(s.pts.length/2)));
    for(let i=0;i<s.pts.length;i+=2)this.addOrb(s.pts[i].x+rnd(-6,6),s.pts[i].y+rnd(-6,6),s.hue,dv,Math.min(34,5+Math.sqrt(dv)*1.2));
    if(this.on.die)this.on.die(s,k);
    if(s.bot)setTimeout(()=>{const i=this.snakes.indexOf(s);if(i>=0)this.snakes.splice(i,1);this.add(this.nick(),{bot:1,score:botScore()})},2500);
  }
  ai(s,dt){
    const h=s.pts[0],r=rad(s);let want=s.want,tgt=null,wb=0;
    if(Math.hypot(h.x,h.y)>R-350){s.want=Math.atan2(-h.y,-h.x);s.boost=0;return}
    if(s.aggr&&s.score>150){let b=1e12;
      for(const o of this.snakes){if(o===s||!o.alive||o.prot>0||o.score*1.4>s.score)continue;const q=o.pts[0],dx=q.x-h.x,dy=q.y-h.y,d2=dx*dx+dy*dy;
        if(d2<b&&d2<450*450){b=d2;tgt={x:q.x+Math.cos(o.ang)*rad(o)*7,y:q.y+Math.sin(o.ang)*rad(o)*7}}}
      if(tgt){want=Math.atan2(tgt.y-h.y,tgt.x-h.x);wb=(b<250*250&&s.score>60)?1:0}}
    if(!tgt){
      if(--s.tk<=0||(s.t&&s.t.e)){s.tk=25;s.t=null;let b=1e12;const cx=((h.x+R)/CELL|0)+1,cy=((h.y+R)/CELL|0)+1;for(let i=Math.max(0,cx-2);i<=Math.min(GN-1,cx+2);i++)for(let j=Math.max(0,cy-2);j<=Math.min(GN-1,cy+2);j++){const g=this.cells[i*GN+j];if(!g)continue;for(const o of g){if(o.e)continue;const dx=o.x-h.x,dy=o.y-h.y,d2=(dx*dx+dy*dy)/o.v;if(d2<b&&d2<400*400){b=d2;s.t=o}}}}
      if(s.t)want=Math.atan2(s.t.y-h.y,s.t.x-h.x);else want+=rnd(-.1,.1)*dt;
    }
    const th=[],TR=520;
    for(const o of this.snakes){if(o===s||!o.alive)continue;const ro=rad(o),L=o.pts.length*ro*1.1+TR+ro;
      if(Math.abs(h.x-o.pts[0].x)>L||Math.abs(h.y-o.pts[0].y)>L)continue;
      for(let j=0;j<o.pts.length;j++){const p=o.pts[j];if(Math.abs(p.x-h.x)<TR&&Math.abs(p.y-h.y)<TR)th.push(p.x,p.y,ro)}}
    const edge=Math.hypot(h.x,h.y)>R-900;
    if(!th.length&&!edge){s.want=want;s.boost=wb;return}
    const ds=[r*2.5,r*5,r*9],cands=[want];for(let k=-4;k<=4;k++)cands.push(s.ang+k*.28);
    let bestA=want,bestS=-1e9,bc=0;
    for(const a of cands){const cx=Math.cos(a),cy=Math.sin(a);let c=1e9;
      for(const d of ds){const px=h.x+cx*d,py=h.y+cy*d;c=Math.min(c,R-150-Math.hypot(px,py));
        for(let i=0;i<th.length;i+=3){const dx=px-th[i],dy=py-th[i+1],q=Math.sqrt(dx*dx+dy*dy)-th[i+2]-r*1.1-12;if(q<c)c=q}}
      const df=Math.abs(Math.atan2(Math.sin(a-want),Math.cos(a-want)));
      const sc=(c<0?-1000+c*4:0)-df*30;
      if(sc>bestS){bestS=sc;bestA=a;bc=c}}
    s.want=bestA;s.boost=(bc<r*2&&s.score>25)?1:wb;
  }
  step(s,dt){
    const fast=s.boost&&s.score>8,sp=(fast?4.8:2.9)*(s.spd||1),rr=rad(s);
    let d=s.want-s.ang;d=Math.atan2(Math.sin(d),Math.cos(d));
    const mt=0.08*dt*(fast?.85:1)*Math.max(.3,1-rr/160)*(s.bot?1.15:1)*Math.sqrt(s.spd||1);
    s.ang+=Math.max(-mt,Math.min(mt,d));
    const nx=s.hx+Math.cos(s.ang)*sp*dt,ny=s.hy+Math.sin(s.ang)*sp*dt,tr=s.tr;
    let l=tr[tr.length-1],dd=Math.hypot(nx-l.x,ny-l.y);
    while(dd>=ST){const t=ST/dd;l={x:l.x+(nx-l.x)*t,y:l.y+(ny-l.y)*t};tr.push(l);dd=Math.hypot(nx-l.x,ny-l.y)}
    s.hx=nx;s.hy=ny;
    const need=Math.ceil(segN(s)*rr*1.1/ST)+6;
    if(tr.length>need*1.3+60)tr.splice(0,tr.length-need-20);
    layout(s);
    if(fast){s.drain+=Math.max(.02,s.score*.00001)*dt;if(s.drain>=3){const l2=Math.floor(s.drain);s.drain-=l2;s.score-=l2;const t=s.pts[s.pts.length-1];this.addOrb(t.x,t.y,s.hue,l2,Math.min(20,4+Math.sqrt(l2)))}}
  }
  update(dt){
    this.f++;const S=this.snakes;
    for(const s of S){if(!s.alive)continue;if(s.bot&&((this.f+s.id)&1)===0)this.ai(s,dt*2);this.step(s,dt)}
    for(const s of S){if(!s.alive)continue;const h=s.pts[0],r=rad(s),m=r+60;
      const x0=Math.max(0,((h.x-m+R)/CELL|0)+1),x1=Math.min(GN-1,((h.x+m+R)/CELL|0)+1),y0=Math.max(0,((h.y-m+R)/CELL|0)+1),y1=Math.min(GN-1,((h.y+m+R)/CELL|0)+1);
      for(let cx=x0;cx<=x1;cx++)for(let cy=y0;cy<=y1;cy++){const a=this.cells[cx*GN+cy];if(!a)continue;
        for(let q=a.length-1;q>=0;q--){const o=a[q],dx=h.x-o.x,dy=h.y-o.y;if(dx>m||dx<-m||dy>m||dy<-m)continue;
          const d=Math.hypot(dx,dy);
          if(d<r+6){s.score+=o.v;if(this.on.eat)this.on.eat(s,o);this.kill(o);continue}
          if(d<r+55){const k=Math.min(1,7*dt/Math.max(d,1));this.move(o,o.x+dx*k,o.y+dy*k)}}}}
    const dead=[];
    for(const s of S){if(!s.alive)continue;
      if(s.prot>0){s.prot-=dt;continue}
      const h=s.pts[0],r=rad(s);
      const hd=Math.hypot(h.x,h.y);
      if(hd>R){if(s.god){const k=(R-5)/hd;s.hx*=k;s.hy*=k;h.x=s.hx;h.y=s.hy}else dead.push([s,null]);continue}
      out:for(const o of S){if(o===s||!o.alive||o.prot>0)continue;const ro=rad(o),lim=ro*.9+r*.4,L=o.pts.length*ro*1.1+lim;
        if(Math.abs(h.x-o.pts[0].x)>L||Math.abs(h.y-o.pts[0].y)>L)continue;
        for(let j=1;j<o.pts.length;j++){const dx=h.x-o.pts[j].x,dy=h.y-o.pts[j].y;if(dx*dx+dy*dy<lim*lim){if(s.god){dead.push([o,s]);break}dead.push([s,o]);break out}}}}
    for(const [s,k] of dead)this.die(s,k);
    if(this.orbs.length<ORBS)this.fill();
  }
}
root.SN={World,R,rad,segN,BR,SKINS,initScore,botScore,ACCS,rnd};
if(typeof module!=='undefined')module.exports=root.SN;
})(typeof window!=='undefined'?window:globalThis);
