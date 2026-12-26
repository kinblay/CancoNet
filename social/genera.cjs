// Crea vídeos verticals i els peus dels dos canals, sense connectar cap compte.
// Ús: node genera.cjs [carpeta] [número] • Requereix @napi-rs/canvas i ffmpeg.
const fs=require('node:fs'),path=require('node:path'),{spawn}=require('node:child_process');
const {once}=require('node:events');
const {createCanvas,GlobalFonts}=require('@napi-rs/canvas');
const bank=require('./reptes.json');
const out=path.resolve(process.argv[2]||'sortida');
const num=Number(process.argv[3]||0);
const pad=n=>String(n).padStart(2,'0');
const fps=25, dur=12, W=1080,H=1920;
const C=createCanvas(W,H),g=C.getContext('2d');
const families=['Barlow Condensed','Inter','Montserrat'];
for(const name of families){
 const f=path.join(__dirname,'fonts',name+'.ttf'); if(fs.existsSync(f))GlobalFonts.registerFromPath(f,name);
}
const ink='#0b0b1c',cream='#fff9ea',gold='#ffcf32',red='#ff544d',mint='#55efbc';
const swatches=[gold,'#89e9f4','#ff9282','#c9afff'];
const clamp=v=>Math.min(1,Math.max(0,v)), ease=v=>1-(1-clamp(v))**4;
function disc(c,x,y,r,col){c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=col;c.fill()}
function box(x,y,w,h,r,col){g.fillStyle=col;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()}
function label(msg,x,y,size,color,limit=900,align='left',font='Inter'){
 g.font='bold '+size+'px "'+font+'",sans-serif';
 let w=g.measureText(msg).width;
 if(w>limit){size*=limit/w;g.font='bold '+size+'px "'+font+'",sans-serif'}
 g.textAlign=align;g.textBaseline='middle';g.fillStyle=color;g.fillText(msg,x,y);
}
function star(cx,cy,r,angle,col){
 g.save();g.translate(cx,cy);g.rotate(angle);g.fillStyle=col;g.beginPath();
 for(let i=0;i<16;++i){const a=Math.PI*i/8,R=i%2?r*.41:r;g.lineTo(Math.cos(a)*R,Math.sin(a)*R)}
 g.closePath();g.fill();g.restore()
}
function vinyl(accent){
 const v=createCanvas(690,690),c=v.getContext('2d');
 c.translate(345,345);disc(c,0,0,340,'#24243e');disc(c,0,0,331,'#090913');
 for(let i=124;i<325;i+=5){c.beginPath();c.arc(0,0,i,0,Math.PI*2);c.strokeStyle=i%4?'#25253b':'#414159';c.lineWidth=1.5;c.stroke()}
 for(const a of [-.9,Math.PI-.9]){
   for(let i=0;i<40;i++){c.beginPath();c.arc(0,0,220,a+i*.012,a+(i+1)*.012);c.lineWidth=194;c.strokeStyle='rgba(194,197,255,'+(.2*Math.sin(i/40*Math.PI))+')';c.stroke()}
 }
 disc(c,0,0,118,accent);disc(c,0,0,80,ink);disc(c,0,0,67,accent);disc(c,0,0,14,ink);
 c.fillStyle=ink;c.fillRect(-20,-103,40,9); c.fillRect(-20,94,40,9);
 return v
}
function frame(q,t,v,accent){
 const ans=ease((t-7)/.40),end=ease((t-9.75)/.48),prog=clamp((t-2)/5);
 g.fillStyle=ink;g.fillRect(0,0,W,H);
 g.save();g.translate(958,336+35*Math.sin(t*.83));g.rotate(.66*t);g.drawImage(v,-345,-345);g.restore();
 for(let i=0;i<4;i++){g.fillStyle=i%2?ink:accent;g.fillRect(0,0,1080,22-i*6)}
 g.save();g.translate(94,235);
 for(let i=0;i<5;i++){let hh=15+39*Math.abs(Math.sin(t*5+i*.86));box(i*13,-hh/2,8,hh,5,i%2?red:gold)}
 label('CançoNet',84,0,54,cream,320,'left','Montserrat');g.restore();
 const m=String(q.n).padStart(2,'0');box(91,337,448,64,32,accent);label('REPTE  '+m+'   /   '+q.tema.toLocaleUpperCase('ca'),315,369,29,ink,396,'center');
 g.save();g.translate(0,-end*39);
 const scrim=g.createLinearGradient(0,390,0,650);
 scrim.addColorStop(0,'rgba(11,11,28,0)');scrim.addColorStop(.4,'rgba(11,11,28,.90)');scrim.addColorStop(1,ink);g.fillStyle=scrim;g.fillRect(0,390,1080,280);
 const longest=Math.max(...q.linies.map(s=>{g.font='bold 122px "Barlow Condensed",sans-serif';return g.measureText(s).width}));
 const fs=Math.min(138,122*858/longest),lh=fs*1.04;
 q.linies.forEach((l,i)=>{
  let tr=ease((t+.16-i*.072)/.4);
  label(l,89-68*(1-tr),648+lh*(i-(q.linies.length-1)/2)+8*(1-tr),fs,i===q.linies.length-1?accent:cream,855,'left','Barlow Condensed')
 });
 const y0=908;
 for(let j=0;j<3;j++){
   let appear=ease((t-.44-j*.16)/.43), hit=q.bona===j;
   let y=y0+155*j;
   g.save();g.globalAlpha=appear*(hit?1:1-.73*ans);
   g.translate(91-165*(1-appear)+(hit?16*ans:0),y);
   box(0,0,835,130,27,ans&&hit?mint:'#27273f');
   disc(g,70,65,41,ans&&hit?ink:'#41415e');
   label('ABC'[j],70,67,43,hit&&ans?mint:cream,60,'center');
   label(q.opcions[j],141,65,57,hit&&ans?ink:cream,hit&&ans?579:654);
   if(hit&&ans){g.strokeStyle=ink;g.lineJoin=g.lineCap='round';g.lineWidth=11;g.beginPath();g.moveTo(743,65);g.lineTo(766,85);g.lineTo(802,41);g.stroke()}
   g.restore();
 }
 g.restore();
 if(!ans){
   box(91,1411,736,13,7,'#373750');
   if(prog<1)box(91,1411,Math.max(2,736*(1-prog)),13,7,prog>.69?red:accent);
   label(String(Math.ceil((1-prog)*5)),887,1415,64,prog>.69?red:accent,82,'center');
   label('Quina tries?',90,1518,49,cream,795);
 }else{
   g.save();g.globalAlpha=ans;g.translate(0,14*(1-ans));
   label(q.pista,93,1361,41,mint,842);
   if(!end){label('L’has encertada?',90,1480,64,cream,840);star(849,1488,57,t*1.8,accent)}
   g.restore()
 }
 if(end){
   g.save();g.globalAlpha=end;g.translate(0,43*(1-end));
   box(90,1430,841,137,29,accent);
   label('Juga a canconet.net',128,1497,62,ink,700,'left','Montserrat');
   g.lineWidth=9;g.strokeStyle=ink;g.beginPath();g.moveTo(823,1525);g.lineTo(877,1471);g.lineTo(826,1471);g.moveTo(877,1471);g.lineTo(877,1522);g.stroke();g.restore()
 }
 for(let i=0;i<57;i++){let h=26+Math.min(166,Math.max(5,95+48*Math.cos(i*.32+t*3)+29*Math.cos(i*1.4+t*8)+18*Math.cos(i*.6+t*10)));box(i*20-14,1930-h,12,h,6,(i%7===0?red:i%7===1?gold:'#363653'))}
 if(t>=7&&t<8.72)for(let i=0;i<22;i++){
   let u=(t-7)/1.7,x=(i*371+23)%1090+56*Math.sin(6*u+i),y=Math.pow(u,1.3)*(1760+i%5*60)-100-i%4*72;
   if(x<85||x>937||y<444||y>1540)star(x,y,15+i%3*9,t+i,[mint,gold,red,accent][i%4])
 }
}
function copy(q){
 const suffix='#CançoNet #MúsicaEnCatalà #'+q.tag;
 const instagram=q.peu+'\n\nTria A, B o C abans que s’acabi el temps. Posa a prova algú que sempre canta al cotxe.\n\nJuga a canconet.net\n'+suffix;
 const tiktok=q.linies.join(' ')+' 👀 A, B o C?\nMés reptes a canconet.net\n'+suffix;
 return {instagram,tiktok}
}
async function render(q){
 if(!Number.isInteger(q.n)||q.n<=0||![0,1,2].includes(q.bona)||q.opcions.length!==3||new Set(q.opcions).size!==3||!q.font.startsWith('https://')||q.linies.length>3)throw new Error('Revisa el repte '+q.n);
 const id=pad(q.n),a=swatches[(q.n-1)%4],v=vinyl(a);
 const f=path.join(out,'videos','Canconet_'+id+'.mp4');
 const tmp=f+'.tmp.mp4';
 const captions=copy(q);
 fs.writeFileSync(path.join(out,'textos',id+'.txt'),['INSTAGRAM',captions.instagram,'','TIKTOK',captions.tiktok,'','NOTA INTERNA · NO COPIAR','Solució '+('ABC'[q.bona])+' · '+q.opcions[q.bona],q.pista,q.font,''].join('\n'));
 if(process.env.MOSTRA){for(const t of [3,11]){frame(q,t,v,a);fs.writeFileSync(path.join(out,id+'-'+t+'.png'),C.toBuffer('image/png'))}return}
 const proc=spawn('ffmpeg',['-hide_banner','-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgba','-s',W+'x'+H,'-r',String(fps),'-i','pipe:0','-an','-vcodec','libx264','-preset','veryfast','-threads','4','-crf','19','-pix_fmt','yuv420p','-movflags','+faststart',tmp],{stdio:['pipe','ignore','inherit']});
 const done=once(proc,'exit');
 for(let i=0;i<dur*fps;i++){
  frame(q,i/fps,v,a);
  if(!proc.stdin.write(Buffer.from(C.data())))await once(proc.stdin,'drain')
 }
 proc.stdin.end();const [status]=await done;
 if(status!==0)throw new Error('FFmpeg ha fallat');fs.renameSync(tmp,f);console.log('Creat',f)
}
(async()=>{
 for(const d of ['videos','textos'])fs.mkdirSync(path.join(out,d),{recursive:true});
 if(new Set(bank.map(q=>q.n)).size!==bank.length||num&&!bank.some(q=>q.n===num))throw new Error('Números de repte incorrectes');
 for(const q of bank)if(!num||q.n===num)await render(q);
})().catch(err=>{console.error(err);process.exitCode=1});
