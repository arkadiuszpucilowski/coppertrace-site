import * as T from 'three';
import css from './signal.css?raw';
import view from './view.html?raw';

// Keep the server-rendered portfolio available until the interactive view is ready.
const host = document.createElement('div');
const shadow = host.attachShadow({mode:'open'});
shadow.innerHTML = '<style>'+css+'</style>'+view;
const $=s=>s==='html'?document.documentElement:shadow.querySelector(s),pi=Math.PI,tau=pi*2,cl=x=>Math.max(0,Math.min(1,x)),mix=(a,b,t)=>a+(b-a)*t;
let pl=document.documentElement.lang==='pl',reduce=matchMedia('(prefers-reduced-motion: reduce)').matches,paused=reduce,idx=-1,progress=0,t=0,w,h,small,dx=0,dy=0,rot=0,tilt=0,drag,shift=0,mode=0,focus=-1,manual=null;
const tr=(a,b)=>pl?b:a;
const pages=[
['Measure.|Understand.|Build.','Mierz.|Zrozum.|Buduj.','I’m Arek. I build instruments, study radio signals and document what I find inside electronic devices.','Tu Arek. Buduję przyrządy, badam sygnały radiowe i zaglądam do wnętrza elektroniki.','Embedded  /  RF  /  Electronics'],
['ToolkitRC|P200','ToolkitRC|P200','A Pico bridge gives a bench supply browser controls. I verified 5 V and 6 V at the output and tested USB-C switching.','Pico pozwala sterować zasilaczem z przeglądarki. Sprawdziłem 5 V i 6 V na wyjściu oraz sterowanie USB-C.','01  /  Power electronics','toolkitrc-p200'],
['Sky|Serpent','Sky|Serpent','Multiple receivers observe the same radio environment. Scroll to see the PCB traces turn into a simulated spectrum.','Kilka odbiorników obserwuje to samo otoczenie radiowe. Przewiń, aby zamienić ścieżki PCB w symulowane widmo.','02  /  RF research','sky-serpent'],
['DJI O4|× Pico','DJI O4|× Pico','A Pico sends ARM and DISARM states over UART for repeatable tests. Select a component on the model to inspect it.','Pico wysyła stany ARM i DISARM przez UART. Wybierz element na płytce, aby poznać jego funkcję.','03  /  Embedded systems','dji-o4-pico'],
['TBS Unify|× LCD','TBS Unify|× LCD','A local display shows the transmitter’s settings. Try switching the simulated channel and watch the signal change.','Wyświetlacz pokazuje ustawienia nadajnika. Zmień symulowany kanał i obserwuj fale radiowe.','04  /  SmartAudio','tbs-unify-pico'],
['Sky AI|P100','Sky AI|P100','A three-card compute server concept. Slide the Tesla P100s into place to see how the cards fit together.','Koncepcja serwera obliczeniowego. Wsuń trzy karty Tesla P100 i zobacz ich układ.','05  /  Local AI'],
['Labrax|Bench','Labrax|Bench','One workstation brings power, measurement and control together. Assemble the instruments, then try the virtual lab.','Zasilanie, pomiary i sterowanie na jednym stanowisku. Złóż zestaw i otwórz wirtualne laboratorium.','06  /  Automation'],
['Signal|lab.','Wirtualny|warsztat.','Adjust the controls to explore a resistive load, a sine wave or a radio spectrum. All readings are simulated.','Sprawdź obciążenie rezystancyjne, sinusoidę lub widmo radiowe. Wszystkie odczyty są symulowane.','Lab  /  Simulation'],
['Engineering|notes.','Notatki|z warsztatu.','Read the original project records or explore how power, control and feedback travel through the bench.','Zobacz dokumentację projektów i prześledź przepływ zasilania, sterowania oraz informacji zwrotnej.','Archive  /  01—04'],
['Behind|the bench.','Po drugiej|stronie stołu.','I’m Arek Pucilowski, Chief Electronics Engineer in radiotherapy physics. My independent projects combine electronics, Linux and RF measurement.','Nazywam się Arek Pucilowski. Jestem głównym inżynierem elektroniki w fizyce radioterapii. Po pracy łączę elektronikę, Linux i pomiary RF.','About  /  CopperTrace'],
['Let’s talk|hardware.','Napisz|do mnie.','Have a question about a measurement or a build? Get in touch through the CopperTrace contact form.','Masz pytanie o wyniki pomiarów albo projekt? Skorzystaj z formularza kontaktowego CopperTrace.','Contact  /  CopperTrace']];
const base=pl?'/pl/':'/',link=i=>base+'projects/'+pages[i][5]+'/';
function go(i){$('nav').classList.remove('open');$('dialog').close();scrollTo({top:i/10*(document.documentElement.scrollHeight-innerHeight),behavior:paused||Math.abs(i-progress)>1.1?'instant':'smooth'})}
function btn(title,action,style=''){return '<button class="'+style+'" data-act="'+action+'">'+title+'</button>'}
function url(title,href){return '<a href="'+href+'">'+title+' ↗</a>'}
function modal(title,content){$('#list').innerHTML='<h2>'+title+'</h2>'+content;$('dialog').showModal()}
function projectList(notes=false){$('nav').classList.remove('open');modal(notes?tr('Engineering notes','Notatki'):tr('Projects','Projekty'),pages.slice(1,notes?5:7).map((a,k)=>notes?'<p>'+url(a[0].replace('|',' '),link(k+1))+'</p>':btn('0'+(k+1)+'　'+a[0].replace('|',' ')+' →','go('+(k+1)+')')).join(''))}
function gallery(){
  modal(tr('Bench gallery','Galeria warsztatu'),'<img src="/images/p200-panel-20261010.png" alt="Labrax · P200"><p>'+url(tr('P200 control panel','Panel sterowania P200'),link(1))+'</p>')
}
$('#close').onclick=()=>$('dialog').close();$('#menu').onclick=()=>$('nav').classList.toggle('open');
function nextChip(){inspect((focus+1)%4)}function control(){manual=manual===null?true:!manual;render(idx)}
function render(i){
if(i!==idx){rot=tilt=0;focus=-1;manual=null;$('#details').hidden=true}idx=i;
let a=pages[i];$('html').lang=pl?'pl':'en';$('#lang').textContent=pl?'EN':'PL';$('#motion').textContent=paused?'▷':'Ⅱ';$('#motion').title=paused?tr('Enable motion','Włącz ruch'):tr('Reduce motion','Ogranicz ruch');
$('nav').innerHTML=[tr('Projects','Projekty'),'Lab',tr('Notes','Notatki'),tr('About','O mnie'),tr('Contact','Kontakt')].map((s,k)=>btn(s,k?'go('+(6+k)+')':'projectList()',k?i===6+k?'active':'':i>0&&i<7?'active':'')).join('');
let words=a[+pl].split('|'),fin=words.pop();$('h1').innerHTML=words.join('<br>')+'<br><em>'+fin+'</em>';$('.tag').textContent=pl?['Embedded / RF / Elektronika','01 / Zasilanie','02 / Badania RF','03 / Systemy wbudowane','04 / SmartAudio','05 / Lokalne AI','06 / Automatyzacja','Lab / Symulacja','Archiwum / 01—04','O mnie / CopperTrace','Kontakt / CopperTrace'][i]:a[4];$('#copy p').textContent=a[2+ +pl];
let act=(s,func)=>btn(s,func,'pill primary'),read=tr('Read notes','Czytaj opis');
$('#actions').innerHTML=[act(tr('Explore projects','Zobacz projekty')+' ↓','go(1)')+btn(tr('Open lab','Otwórz lab')+' ↗','go(7)'),act(manual?tr('Assemble','Złóż'):tr('Explode view','Rozłóż'),'control()')+url(read,link(1)),act(tr('RF simulator','Symulator RF'),'lab(2)')+url(read,link(2)),act(tr('Inspect chip','Zbadaj układ'),'nextChip()')+url(read,link(3)),act(tr('Next channel','Kolejny kanał'),'channel()')+url(read,link(4)),act(manual?tr('Remove cards','Wysuń karty'):tr('Install cards','Wsuń karty'),'control()'),act(manual?tr('Separate','Rozsuń'):tr('Assemble','Złóż'),'control()')+btn(tr('Try lab','Otwórz lab'),'go(7)'),'',act(tr('Browse notes','Lista notatek'),'projectList(true)')+btn(tr('Signal path','Tor sygnału'),'diagram()'),act(tr('Gallery','Galeria'),'gallery()')+url(tr('About me','O mnie'),base+'about/'),'<a class="pill primary" target="_blank" rel="noopener" href="'+base+'contact/">'+tr('Contact','Kontakt')+' ↗</a>'+btn(tr('Start again','Od początku'),'go(0)')][i];
$('#num').textContent=String(i+1).padStart(2,'0');$('#scroll').textContent=i===10?tr('↑ Back to top','↑ Na początek'):tr('↓ Follow the signal','↓ Śledź sygnał');$('#scroll').onclick=()=>go((i+1)%11);
$('#dots').innerHTML=pages.map((p,n)=>'<button aria-label="'+p[+pl].replaceAll('|',' ')+'" title="'+p[+pl].replaceAll('|',' ')+'" class="'+(n===i?'active':'')+'" data-act="go('+n+')"></button>').join('');
$('#cap').textContent=i===0?'FIG. 01   /   PCB · CU':i===2?tr('RF field · simulation','Pole RF · symulacja'):i===7?'':i===8?tr('Signal flow','Tor sygnału'):tr('Concept model · drag to rotate','Model poglądowy · przeciągnij');$('#desk').hidden=i!==7;host.classList.toggle('lab',i===7);if(i===7)panel();if(i===3&&focus>=0)inspect(focus)
}
$('#lang').onclick=()=>{try {localStorage.setItem('ct-lang',pl?'en':'pl')}catch{} location.assign(pl?'/':'/pl/')};$('#motion').onclick=()=>{paused=!paused;render(idx)};
function diagram(){modal(tr('Signal path','Tor sygnału'),['Browser → USB → Pico','Pico → P200 → Load','P200 → Pico → Labrax'].map((s,i)=>'<p><b>'+s+'</b><br>'+[tr('Set voltage and current limits.','Ustaw napięcie i limit prądu.'),tr('Apply the setpoint and power the load.','Zastosuj ustawienia i zasil obciążenie.'),tr('Compare the measured output with the setpoint.','Porównaj wynik pomiaru z nastawą.')][i]+'</p>').join(''))}
let settings=[[5,10,1],[2,500,0],[5800,24,0]],ch=4;
function lab(m){mode=m;go(7);panel()}
function panel(){
$('#modes').innerHTML=['DC',tr('Scope','Oscyloskop'),'SDR'].map((s,i)=>btn(s,'mode='+i+';panel()',mode===i?'active':'')).join('');
let spec=[[[tr('Voltage','Napięcie'),0,24,.1,'V'],[tr('Load','Opór'),1,100,1,'Ω'],[tr('Limit','Limit'),.1,5,.1,'A']],[[tr('Peak','Amplituda'),.2,5,.1,'V'],['Freq.',50,2000,10,'Hz'],[tr('Phase','Faza'),0,360,1,'°']],[[tr('Centre','Środek'),5700,5900,1,'MHz'],[tr('Gain','Zysk'),0,40,1,'dB'],[tr('Noise','Szum'),0,30,1,'dB']]][mode];
$('#controls').innerHTML=spec.map(([s,min,max,step,u],k)=>'<label>'+s+'<input type=range min="'+min+'" max="'+max+'" step="'+step+'" value="'+settings[mode][k]+'" data-k="'+k+'" data-unit="'+u+'"><output>'+settings[mode][k]+' '+u+'</output></label>').join('');scope()}
function scope(){
let cv=$('#trace'),g=cv.getContext('2d'),[a,b,c]=settings[mode],I=Math.min(a/b,c),V=I*b;cv.width=800;cv.height=288;g.fillStyle='#080e10';g.fillRect(0,0,800,288);g.strokeStyle='#233133';g.beginPath();for(let i=0;i<=800;i+=40){g.moveTo(i,0);g.lineTo(i,288);g.moveTo(0,i);g.lineTo(800,i)}g.stroke();g.beginPath();let peak=-120;
for(let x=0;x<800;x++){let f=a-50+x/8,p=-99+c+Math.sin(x*43)*3+Math.cos(x*7)*4+b;[5740,5800,5860].forEach((f0,i)=>p+=(42+i*3)*Math.exp(-(((f-f0)/3)**2)));peak=Math.max(p,peak);let y=[262-V*9.7,144-a*24*Math.sin(tau*b*x/200000+c*pi/180),262-(p+110)*1.95][mode];g.lineTo(x,y)}g.strokeStyle='#ffa568';g.lineWidth=3;g.shadowBlur=9;g.shadowColor='#e66f27';g.stroke();$('#reading').textContent=[(I*b<a-.00001?'CC':'CV')+' · '+V.toFixed(2)+' V · '+I.toFixed(3)+' A · '+(I*V).toFixed(2)+' W',(2*a).toFixed(1)+' Vpp · '+(1000/b).toFixed(2)+' ms · 0.2 ms/div', (a-50)+'–'+(a+50)+' MHz · Peak '+Math.round(peak)+' dB (sim)'][mode]}

const actions = {
  'projectList()':()=>projectList(), 'projectList(true)':()=>projectList(true),
  'control()':control, 'channel()':channel, 'nextChip()':nextChip,
  'lab(2)':()=>lab(2), 'diagram()':diagram, 'gallery()':gallery
};
shadow.addEventListener('click', event=>{
  const action=event.target.closest('[data-act]')?.dataset.act;
  if(!action)return;
  const jump=action.match(/^go\((\d+)\)$/);
  const instrument=action.match(/^mode=(\d);panel\(\)$/);
  if(jump)go(Number(jump[1]));
  else if(instrument){mode=Number(instrument[1]);panel()}
  else actions[action]?.();
});
$('#controls').oninput=({target})=>{
  settings[mode][target.dataset.k]=Number(target.value);
  target.nextElementSibling.textContent=target.value+' '+target.dataset.unit;
  scope();
};
// Three.js instrument models
const V=T.Vector3,scene=new T.Scene(),cam=new T.OrthographicCamera(-4,4,4,-4,.1,100);cam.position.z=20;
let renderer;try{renderer=new T.WebGLRenderer({canvas:$('#gl'),alpha:true,antialias:true});renderer.outputColorSpace=T.SRGBColorSpace}catch(e){}
let root=new T.Group();scene.add(root);const groups=pages.map(()=>{let g=new T.Group();root.add(g);return g});
scene.add(new T.HemisphereLight(0xfff0df,0x606580,1.35));
for(let [x,y,z,col,p] of [[-4,6,4,0xffe8cc,3],[4,0,1,0xff8c45,3],[-3,-3,1,0xace2fa,1.7],[1,4,-3,0xffd5b0,4]]){let l=new T.DirectionalLight(col,p);l.position.set(x,y,z);scene.add(l)}
let mat=(color,metalness=.36,roughness=.38)=>new T.MeshStandardMaterial({color,metalness,roughness}),cu=mat(0xc46c39,.62,.23),gold=mat(0xffb764,.52),grey=mat(0x444951),black=mat(0x191c20),pcb=mat(0x104342),white=mat(0xbbbdc0),glow=new T.MeshBasicMaterial({color:0xffbe70}),blue=new T.MeshBasicMaterial({color:0x75e8de});
const cube=new T.BoxGeometry(),sphere=new T.SphereGeometry(1,24,14);
function obj(g,geo,m,x=0,y=0,z=0,X=1,Y=1,Z=1){let o=new T.Mesh(geo,m);o.scale.set(X,Y,Z);o.position.set(x,y,z);g.add(o);return o}
function box(g,m,...v){return obj(g,cube,m,...v)}
function ball(g,m,...v){return obj(g,sphere,m,...v)}
function group(g,x=0,y=0,z=0){let a=new T.Group();g.add(a);a.position.set(x,y,z);return a}
function label(g,s,x,y,z,width,height,color='#ffc080'){
let canvas=document.createElement('canvas');canvas.width=512;canvas.height=128;let l=canvas.getContext('2d');l.fillStyle='#0b1217';l.fillRect(0,0,512,128);l.fillStyle=color;l.textAlign='center';l.font='bold 72px monospace';l.fillText(s,256,90,480);let tx=new T.CanvasTexture(canvas);tx.colorSpace=T.SRGBColorSpace;return obj(g,new T.PlaneGeometry(width,height),new T.MeshBasicMaterial({map:tx}),x,y,z)}
function board(g,X,Y){
box(g,pcb,0,0,0,X,Y,.14);
for(let s of [-1,1])for(let n=0;n<15;n++){let y=(n-7)*Y/17;box(g,gold,s*(X/2-.14),y,.085,.17,.09,.04);box(g,cu,s*X*.32,y,.077,X*.29,.018,.01)}
for(let i=-4;i<=4;i++)for(let s of [-1,1]){box(g,white,i*.17,s*.72,.13,.08,.27,.05);box(g,white,s*.86,i*.14,.13,.25,.07,.05)}
return box(g,black,0,0,.18,1.53,1.3,.19)}
let p=groups[1],lid=group(p),face=group(p),mid=group(p),bottom=group(p);
box(lid,grey,0,.86,0,4.1,.18,2.7);for(let i=0;i<19;i++)box(lid,black,-1.6+i*.15,.96,0,.07,.03,1.85);
box(bottom,black,0,-.91,0,4.12,.18,2.74);for(let s of [-1,1])box(bottom,grey,2*s,-.21,0,.1,1.34,2.68);
mid.rotation.x=-pi/2;board(mid,3.84,2.5);for(let i=0;i<7;i++)box(mid,white,1+i*.11,0,.35,.065,1.7,.55);
box(face,black,0,0,1.43,4.15,1.85,.21);label(face,'05.00 V',-.69,.27,1.55,2.2,.6,'#87f5de');label(face,'1.00 A',-.69,-.31,1.55,2.2,.49);for(let i of [-1,1])obj(face,new T.CylinderGeometry(.23,.23,.18,24),i===1?cu:grey,1.42+i*.29,-.38,1.61).rotation.x=pi/2;label(face,'P200',1.25,.4,1.55,1.08,.35)
let d=groups[3],chip=board(d,4.25,3.2),lens=group(d,1.28,.65,.13);
for(let i=0;i<3;i++)obj(lens,new T.CylinderGeometry(.5-i*.112,.5-i*.112,.2,40),[grey,black,pcb][i],0,0,i*.18+.08).rotation.x=pi/2;
let usb=box(d,white,-1.76,-.6,.29,.82,.66,.39),radio=box(d,grey,-1.22,.85,.24,1,.84,.29);
box(d,black,-1.77,-.6,.49,.52,.29,.03);label(d,'O4',0,0,.29,1,.39);let picks=[chip,lens,usb,radio],highlight=new T.BoxHelper(chip,0xffad66);scene.add(highlight);highlight.visible=false;
function inspect(i){focus=i;$('#details').hidden=false;$('#details').textContent=[tr('Processor · handles image data.','Procesor · przetwarza obraz.'),tr('Lens · focuses light onto the sensor.','Obiektyw · skupia światło na matrycy.'),tr('USB · connects to the host computer.','USB · połączenie z komputerem.'),tr('RF stage · processes the radio signal.','Tor RF · przetwarza sygnał radiowy.')][i]}
let tx=groups[4];board(tx,3.6,2.35);box(tx,black,0,0,.42,2.88,1.3,.22);box(tx,grey,1.31,1.74,0,.18,1.6,.18);
let lcd,waves=[];function channel(){ch=(ch+1)%8;if(lcd){tx.remove(lcd);lcd.material.map.dispose();lcd.material.dispose();lcd.geometry.dispose()}lcd=label(tx,'R'+(ch+1)+' '+(5658+37*ch),0,0,.55,2.55,.84,'#83fbcc')}ch=3;channel();
for(let i=0;i<4;i++)waves.push(obj(tx,new T.TorusGeometry(1,.022,6,40,pi*.83),glow,1.31,2.1,0));
let cards=[],rack=groups[5];box(rack,pcb,0,-1.6,0,4.8,.14,3.8);
for(let i=0;i<3;i++){
let a=group(rack,0,0,(i-1)*1.29);cards.push(a);box(a,black,0,0,0,4.6,1.55,.81);box(a,white,-2.31,0,0,.095,1.78,.91);box(a,gold,.1,-.83,0,2.65,.13,.07);
for(let n=0;n<12;n++)box(a,grey,1.13+.09*n,0,.418,.045,1.44,.04);box(a,cu,-2.06,0,.415,.07,1.52,.03);label(a,'TESLA P100',-.49,.08,.42,2.45,.52,'#c1d797')}
let bench=groups[6],units=[];
box(bench,grey,0,-1.55,0,5.1,.17,2.35);
for(let i=0;i<3;i++){let a=group(bench);units.push(a);box(a,grey,0,0,0,2.16,1.22,1.51);box(a,black,0,0,.76,2.05,1.1,.08);label(a,['5.000 V','0.500 A','LABRAX'][i],-.19,.1,.81,1.45,.48,i===1?'#8ff7cc':'#ffb36f');ball(a,cu,.77,-.13,.82,.16,.16,.14)}
let notes=groups[8],pulse=ball(notes,glow,0,0,0,.105,.105,.105);
for(let i=0;i<3;i++){box(notes,grey,0,1.8-i*1.8,0,3.12,.88,.23);label(notes,['LABRAX','PICO','P200'][i],0,1.8-i*1.8,.125,2.97,.78);if(i<2)box(notes,cu,0,.9-i*1.8,0,.05,.94,.04)}
units.forEach((a,i)=>a.position.set(i===2?0:i?1.15:-1.15,i===2?.52:-.82,0));groups[9].add(bench.clone());let end=groups[10];
for(let i=0;i<3;i++){let r=2.45-.65*i;let ring=obj(end,new T.TorusGeometry(r,.095,12,90,pi*1.57),cu);ring.rotation.z=.215*pi;ball(end,glow,.78*r,.625*r,0,.13,.13,.13)}box(end,cu,1.27,0,0,3,.15,.15);ball(end,glow,2.77,0,0,.18,.18,.18)

// Copper traces and scroll transitions
const up=new V(0,0,1);let circuit=group(root),packageIC=group(circuit),nets=[],pads=[],paths3=[],lights=[];
let ink=mat(0x16191c,.27,.42),rim=mat(0x8a4d2c,.62,.22),copperLine=mat(0xf29356,.43,.31);
box(packageIC,black,0,0,0,2.04,2.04,.22);box(packageIC,rim,0,0,.12,1.89,1.89,.06);box(packageIC,ink,0,0,.17,1.84,1.84,.07);
for(let n=0;n<3;n++){
let r=.61-.16*n,vs=[];for(let k=0;k<6;k++){let a=pi/6+k*pi/3;vs.push(new V(r*Math.cos(a),r*Math.sin(a),.22))}
for(let k=0;k<5;k++){let a=vs[k],b=vs[k+1],q=a.clone().lerp(b,.5);box(packageIC,gold,q.x,q.y,q.z,a.distanceTo(b)+.02,.042,.018).rotation.z=Math.atan2(b.y-a.y,b.x-a.x)}
}
box(packageIC,gold,.27,0,.22,.68,.04,.02);ball(packageIC,glow,.6,0,.226,.052,.052,.02);ball(packageIC,gold,-.76,.76,.23,.047,.047,.02);
let ringGeo=new T.TorusGeometry(.064,.017,6,20),beam=new T.MeshBasicMaterial({color:0xffce90});
for(let side=0;side<4;side++)for(let j=0;j<12;j++){
let u=(j-5.5)*.147,end=2.81+.55*(.5+.5*Math.sin(j*12.76+side*5.8+j*j)),bend=1.42+.082*(5.5-Math.abs(j-5.5)),y=u*2.93;
let vs=[[.96,u],[bend,u],[bend+Math.abs(y-u)*.7,u+(y-u)*.7],[end,y*.7+u*.3]].map(([x,v])=>new V(x,v,-.012).applyAxisAngle(up,side*pi/2));
let net=group(circuit),length=0,edges=[];let pt=vs[0];box(net,gold,pt.x,pt.y,.045,.29,.072,.078).rotation.z=side*pi/2;
for(let k=0;k<3;k++){let a=vs[k],b=vs[k+1],L=a.distanceTo(b),seg=box(net,j%3?copperLine:cu,0,0,0,L,.034,.029);seg.rotation.z=Math.atan2(b.y-a.y,b.x-a.x);edges.push({a,b,L,seg,start:length});length+=L}
let pad=obj(net,ringGeo,gold,...vs[3].toArray()),spark=ball(net,beam,0,0,0,.047,.047,.044);nets.push({edges,length,pad,spark,j,side})
}
const upDir=new V(0,0,1);
let cloud=new T.BufferGeometry(),spots=new Float32Array(1800*3);cloud.setAttribute('position',new T.BufferAttribute(spots,3));let dots=new T.Points(cloud,new T.PointsMaterial({color:0xffaa63,size:.044,sizeAttenuation:false}));dots.material.size=2.3;dots.frustumCulled=false;root.add(dots);
function pcbMotion(f){
let rf=idx===2,spread=rf?cl((f+.35)*2.15):0;
circuit.rotation.set(.36+dy*.07,-.22+dx*.09,-.24+.24*f);circuit.scale.setScalar(1-.86*spread);circuit.visible=spread<.97;
dots.visible=rf&&spread>.01;
for(let [n,{edges,length,pad,spark,j,side}] of nets.entries()){
let phase=(t*.42+n*.236+f*2+2)%1,lim=rf?1-spread:cl(.99+f*1.35+.17*Math.sin(n*4.3)+.08*Math.cos(t+n)),dist=length*lim;
pad.visible=lim>.975;spark.visible=lim>.06;
for(let {a,b,L,seg,start} of edges){let q=cl((dist-start)/L);seg.visible=q>0;seg.scale.x=L*q+.012;seg.position.copy(a).lerp(b,q*.5);let loc=(phase*dist-start)/L;if(loc>=0&&loc<=1)spark.position.copy(a).lerp(b,loc)}
spark.position.z=.038;spark.scale.setScalar(.023+.027*Math.sin(pi*phase));if(pad.visible)pad.material=phase>.87?beam:gold;
}
if(dots.visible){for(let i=0;i<1800;i++){let x=i%120/119*6.4-3.2,j=Math.floor(i/120),peak=.38+3.46*Math.exp(-((x-.42)**2)*10)+1.8*Math.exp(-((x+1.42)**2)*16)+1.2*Math.exp(-((x-1.71)**2)*22),noise=Math.sin(i*45+j*3+t*2);
let pt=nets[i%48].edges[2].b;spots[i*3]=mix(pt.x,x,spread);spots[i*3+1]=mix(pt.y,-1.5+j/14*peak+.12*noise,spread);spots[i*3+2]=noise*.26}cloud.attributes.position.needsUpdate=true}
}
let bg=$('#back').getContext('2d'),fg=$('#front').getContext('2d'),cx,cy,size;
function resize(){
w=$('#stage').clientWidth;h=$('#stage').clientHeight;small=innerHeight>innerWidth;cx=w*(small?.5:.727);cy=h*(small?.731:.49);size=Math.min(w*(small?.94:.47),h*(small?.435:.92))/7.5;
let ratio=Math.min(devicePixelRatio,1.65);for(let g of [bg,fg]){g.canvas.width=w*ratio;g.canvas.height=h*ratio;g.setTransform(ratio,0,0,ratio,0,0)}
if(renderer){renderer.setPixelRatio(ratio);renderer.setSize(w,h,false)}cam.left=-cx/size;cam.right=(w-cx)/size;cam.top=cy/size;cam.bottom=(cy-h)/size;cam.updateProjectionMatrix();update()
}
function traces(f){
bg.clearRect(0,0,w,h);fg.clearRect(0,0,w,h);bg.save();bg.translate(cx+dx*8,cy+dy*7);bg.scale(size,size);
for(let i=-17;i<=17;i++)for(let j=-14;j<=14;j++){bg.fillStyle='rgba(233,152,94,'+cl(.37-.018*Math.hypot(i,j))+')';bg.fillRect(i*.3,j*.3,.014,.014)}
for(let k=0;k<4;k++){bg.rotate(pi/2);for(let i=-7;i<8;i++){let x=2.5+.67*Math.sin(i*22+k),y=i*.41;bg.strokeStyle='rgba(229,139,76,'+(.14+.21*Math.max(0,Math.cos(t*.8+i+dx*3+k)))+')';bg.lineWidth=.009;bg.beginPath();bg.moveTo(6,y);bg.lineTo(x+.96,y);bg.lineTo(x+.51,y+.45);bg.lineTo(x,y+.45);bg.stroke();bg.beginPath();bg.arc(x,y+.45,.038,0,tau);bg.stroke()}}
bg.restore();
if(small===false&&!paused&&Math.abs(f)>.27){let v=cl((Math.abs(f)-.27)/.23);fg.save();fg.globalAlpha=v*.86;fg.strokeStyle='#dc905a';fg.lineWidth=1.6;fg.beginPath();fg.moveTo(0,h*.74);fg.lineTo(w*.19,h*.74);fg.lineTo(w*.4,h*.32);fg.lineTo(cx,cy);fg.stroke();fg.restore()}
if(!renderer){bg.fillStyle='#ffba84';bg.font='14px monospace';bg.textAlign='center';bg.fillText('WebGL · '+tr('3D unavailable','3D niedostępne'),cx,cy)}
}
let last=0,dirty=true,blend=0;
function update(){progress=10*cl(scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight));let n=Math.round(progress);if(idx!==n){render(n);blend=0}dirty=true}
function animate(ms){
if(!host.isConnected)return;requestAnimationFrame(animate);if(ms-last<30||document.hidden)return;
let dt=Math.min(.06,(ms-last)*.001);last=ms;if(!paused)t+=dt;
let f=paused?0:progress-idx,fade=paused?1:Math.max(.24,cl((.5-Math.abs(f))*6)),e=cl((f+.32)*1.7);
if(paused)e=.47;
let target=manual===null?e:+manual;blend=paused?target:mix(blend,target,.16);let a=blend;
$('#copy').style.opacity=fade;$('#copy').style.marginTop=(-f*48)+'px';$('#gl').style.opacity=fade;traces(f);
if(!renderer)return;
groups.forEach((g,i)=>g.visible=i===idx);circuit.visible=idx===0||idx===2;dots.visible=false;
root.rotation.set(tilt+(paused?0:dy*.09),rot+(paused?0:dx*.17)+f*.61,0);root.position.y=-f*.65;
if(circuit.visible)pcbMotion(f);p.rotation.set(.38,-.44,.06);lid.position.y=a*1.48;bottom.position.y=-a*1.03;face.position.z=a*1.22;
d.rotation.set(.36,-.46+.17*Math.sin(t*.68),.19);tx.rotation.set(.21,-.32,0);tx.position.y=-.62;
waves.forEach((v,i)=>{let r=((t*(.48+ch*.04)+i*.25)%1);v.scale.setScalar(.29+r*1.12);v.rotation.z=.25;v.visible=r<.93});
rack.rotation.set(.49,-.56,.05);cards.forEach((v,i)=>v.position.y=-.68+(1-cl(a*2-i*.5))*(1.25+i*.43));bench.rotation.set(.27,-.34,0);
units.forEach((v,i)=>v.position.set(i===2?0:(i?1:-1)*(1.15+.52*(1-a)),i===2?.52+1.05*(1-a):-.82,(i-1)*(1-a)));
pulse.position.set(0,1.8-3.6*((t*.48)%1),.24);groups[9].rotation.set(.28,-.3,0);end.rotation.y=.35*Math.sin(t);
highlight.visible=idx===3&&focus>=0;if(highlight.visible){scene.updateMatrixWorld();highlight.setFromObject(picks[focus])}
renderer.render(scene,cam)
}
const zone=$('#touch');window.addEventListener('pointermove',ev=>{if(!paused){dx=ev.clientX/innerWidth*2-1;dy=ev.clientY/innerHeight*2-1}});
zone.onpointerdown=e=>{drag=[e.clientX,e.clientY,rot,tilt];zone.setPointerCapture(e.pointerId)};
zone.onpointermove=e=>{if(drag){rot=drag[2]+(e.clientX-drag[0])*.012;tilt=drag[3]+(e.clientY-drag[1])*.009}};
zone.onpointercancel=()=>drag=null;
zone.onpointerup=e=>{if(drag&&idx===3&&Math.hypot(e.clientX-drag[0],e.clientY-drag[1])<7){
let r=$('#stage').getBoundingClientRect(),ray=new T.Raycaster();ray.setFromCamera(new T.Vector2(e.clientX/w*2-1,1-(e.clientY-r.top)/h*2),cam);let hit=ray.intersectObjects(picks,true)[0];if(hit)inspect(picks.findIndex(v=>v===hit.object||v===hit.object.parent));else $('#details').hidden=true}drag=null};
if(renderer){
  const original=[...document.body.children].filter(el=>el.matches('header,main,footer'));
  document.body.append(host);
  const restore=()=>{host.remove(); original.forEach(el=>el.style.removeProperty('display'))};
  try{
    original.forEach(el=>el.style.setProperty('display','none','important'));
    resize();
    window.addEventListener('scroll',update,{passive:true});
    window.addEventListener('resize',resize);
    $('#gl').addEventListener('webglcontextlost', restore, {once:true});
    requestAnimationFrame(animate);
  }catch(error){restore();console.error(error)}
}
