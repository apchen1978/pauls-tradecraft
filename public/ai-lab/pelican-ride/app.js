const TX={
zh:{doc:"鵜鶘騎行記 · AI Lab · Paul's Tradecraft",title:'能騎多遠，就騎多遠',back:'← AI Lab',about:'怎麼做的',svg:'一隻鵜鶘騎著腳踏車，穿過海邊、城市、沙漠、雪山、海底、月球和土星環',route:'路線',to:'前往',go:'按住加速',beak:'張嘴',bell:'車鈴',bone:'骨架',pause:'暫停',play:'出發',copy:'複製SVG',ok:'已複製',no:'複製失敗',dl:'已騎行約',dx:'橫座標',f0:'還沒吃到魚',f1:n=>`吃了 ${n} 條魚`,
short:['海邊','城市','沙漠','雪山','海底','月球','土星','邊緣'],
name:['海邊','城市','沙漠','雪山','海底','月球','土星環','畫布邊緣'],
cap:['出發。車籃裡只放了一條魚。','天黑了，安全帽戴好，車燈打開。','離海最遠的一段，墨鏡是借來的。','空氣變薄。脖子這麼長，圍巾得多繞兩圈。','路沒斷，只是水面跑到頭頂上去了。','重力只有六分之一，蹬一腳，飛一陣。','冰粒鋪成的路，最薄的地方大約只有十公尺。','再往前就沒有像素了。原來牠一直只是幾行路徑。'],
at:'從一句提示詞開始',ab:[['一句話決定了什麼','題目和方向：一隻騎車的鵜鶘，做到最遠。「騎到畫布邊緣」這個結局，是 Claude 對「最遠」的解讀。'],['其餘怎麼來的','Claude 補上場景、動作計算和玩法，寫成網頁程式，再看截圖修了兩輪。圖案全部由程式畫出，沒有使用圖片檔。之後再改成這個中英文版本。'],['可以帶走的想法','題目開放、沒有標準答案時，一句短提示就能走很遠。換成報價或交期，就要先給資料和驗收條件，因為錯了有代價。'],['怎麼玩','點畫面張嘴接魚，按住加速，點站名換場景。鍵盤：→ 加速，空白鍵張嘴，B 車鈴，X 骨架，P 暫停。里程只是示意。']],close:'繼續騎'},
en:{doc:"The Pelican Ride · AI Lab · Paul's Tradecraft",title:'As far as it can go',back:'← AI Lab',about:'How it was made',svg:'A pelican riding a bicycle past a coast, a city, a desert, mountains, the sea floor, the Moon and the rings of Saturn',route:'Route',to:'Go to',go:'Hold: sprint',beak:'Beak',bell:'Bell',bone:'Bones',pause:'Pause',play:'Ride',copy:'Copy SVG',ok:'Copied',no:'Failed',dl:'Distance, about',dx:'x position',f0:'No fish yet',f1:n=>`${n} fish eaten`,
short:['Coast','City','Desert','Snow','Sea','Moon','Saturn','Edge'],
name:['The coast','The city','The desert','The mountains','The sea floor','The Moon',"Saturn's rings",'Canvas edge'],
cap:['Setting off, with one fish in the basket.','Dark already. Helmet on, lamp on.','As far from the sea as it gets. The sunglasses are borrowed.','Thin air. A neck this long needs extra scarf.','The road goes on. The surface is just overhead now.','One sixth of the gravity. One push, one short flight.','A road of ice grains, about ten metres thick at its thinnest.','No more pixels ahead. It was only ever a few lines of path.'],
at:'It started with one prompt',ab:[['What the sentence decided','The subject and the direction: a pelican on a bicycle, taken as far as possible. Riding to the edge of the canvas is how Claude read "as far as".'],['Where the rest came from','Claude filled in the scenes, the motion and the play, wrote it as web code, then looked at screenshots and fixed it over two rounds. Everything is drawn in code, with no image files. It was adapted into this bilingual version afterwards.'],['An idea to take away','When a task is open and has no right answer, a short prompt can go a long way. A quote or a delivery date needs data and acceptance checks first, because mistakes there cost something.'],['How to play','Tap the scene to open the beak and catch fish, hold to sprint, tap a stop to change scene. Keys: → sprint, Space beak, B bell, X bones, P pause. Distances are illustrative.']],close:'Keep riding'}};
let lang=new URLSearchParams(location.search).get('lang')==='en'?'en':'zh',X=TX[lang];
const $=i=>document.getElementById(i),T=1600,G=700,SEG=5200,N8='http://www.w3.org/2000/svg';
let sd=7;const R=(a=1,b)=>{sd=(sd*16807)%2147483647;const r=sd/2147483647;return b===undefined?r*a:a+r*(b-a)};
const f=n=>Math.round(n*10)/10,rep=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join(''),lerp=(a,b,t)=>a+(b-a)*t,cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));

/* ---------- 場景零件：每塊寬 1600，左右可無縫拼接 ---------- */
const P=(d,c,x='')=>`<path d="${d}" fill="${c}" ${x}/>`;
const L=(d,c,w,x='')=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" ${x}/>`;
const C=(x,y,r,c,e='')=>`<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${c}" ${e}/>`;
const E=(x,y,a,b,c,e='')=>`<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(a)}" ry="${f(b)}" fill="${c}" ${e}/>`;
const B=(y,h,c)=>`<rect x="0" y="${y}" width="${T+1}" height="${h}" fill="${c}"/>`;
const hill=(y,a,c,n=2,ph=R(6))=>{let d=`M0 1400`;for(let x=0;x<=T;x+=32){const t=x/T*2*Math.PI;d+=`L${x+(x==T?1:0)} ${f(y-a*(.6*Math.sin(n*t+ph)+.4*Math.sin((2*n+1)*t+ph*2)))}`}return P(d+`V1400Z`,c)};
const peaks=(y,h,c,sh,cap,n)=>{const w=T/n;return rep(n,i=>{const x=i*w+R(-40,40),H=h*R(.6,1.1),W=w*R(.75,1),t=y-H,k=.32,q=(s,a)=>f(x+s*W*a);return P(`M${f(x-W)} ${y}L${f(x)} ${f(t)}L${f(x+W)} ${y}Z`,c)+P(`M${f(x)} ${f(t)}L${f(x+W)} ${y}H${f(x-W*.1)}L${f(x+W*.1)} ${f(t+H*.55)}L${f(x-W*.06)} ${f(t+H*.3)}Z`,sh)+(cap?P(`M${f(x)} ${f(t)}L${q(1,k)} ${f(t+H*k)}L${q(1,.17)} ${f(t+H*.27)}L${q(1,.07)} ${f(t+H*.4)}L${q(-1,.06)} ${f(t+H*.26)}L${q(-1,.19)} ${f(t+H*.37)}L${q(-1,k)} ${f(t+H*k)}Z`,cap):'')})+B(y-1,700,c)};
const cloud=(x,y,s,c)=>P(`M${x} ${y}h${190*s}c${26*s} 0 ${26*s} ${-38*s} ${-4*s} ${-38*s}c${-6*s} ${-40*s} ${-58*s} ${-46*s} ${-76*s} ${-18*s}c${-22*s} ${-24*s} ${-66*s} ${-10*s} ${-64*s} ${22*s}c${-34*s} ${-8*s} ${-68*s} ${34*s} ${-46*s} ${34*s}Z`,c);
const stars=(n,c='#fff')=>rep(n,()=>C(R(T),R(-900,690),R(.8,2.8),c,`opacity="${f(R(.4,1))}"`));
const fishS=(c,d)=>`<path d="M-34 0C-20 -19 14 -19 32 0C14 19 -20 19 -34 0Z" fill="${c}"/><path d="M-28 0L-52 -16L-46 0L-52 16Z" fill="${c}"/><path d="M-30 2C-14 17 14 16 32 0C14 8 -12 8 -30 2Z" fill="${d}"/><circle cx="18" cy="-4" r="3.4" fill="#10242c"/>`;
const pal=o=>({w:'#fffdf6',ws:'#cfdde2',bl:'#ffb02e',bp:'#ff8a3c',bk:'#24323c',lg:'#ff8a3c',lgd:'#cf5c20',fr:'#e8323c',fd:'#a51d2b',tr:'#26323a',mt:'#7d8f98',sk:'#ffd9a0',wire:'#fff',...o});

const S=[
{km:0,ink:'#0b3c4c',sky:['#4fc0d4','#a8e4dc','#fff0c9'],pal:pal({wire:'#0b3c4c'}),gear:'',
 fix:[[.82,.44,C(0,0,150,'#fff6d2','opacity=".45"')+C(0,0,92,'#fff3b8')]],
 bg:[[.03,()=>rep(5,i=>cloud(i*330+R(60),R(-480,300),R(.8,1.6),'#fff'))],
 [.08,()=>B(520,300,'#2a9fb5')+P('M180 522C260 440 330 470 380 490C440 420 520 450 600 522Z','#5fb7bd')+P('M1050 522C1130 470 1230 480 1330 522Z','#7cc7c6')+rep(46,()=>L(`M${f(R(T))} ${f(R(530,640))}h${f(R(14,70))}`,'#8fe0df',3,'opacity=".7"'))],
 [.2,()=>rep(3,i=>{const x=240+i*520,y=590+i*14%30;return P(`M${x-50} ${y}h110l-18 24h-76Z`,'#e8323c')+P(`M${x} ${y-6}V${y-130}L${x+62} ${y-14}Z`,'#fff')+P(`M${x-8} ${y-6}V${y-108}L${x-46} ${y-14}Z`,'#ffe2b0')})+
  P('M960 660C980 600 1060 580 1120 590C1200 590 1230 630 1260 660Z','#2f7f78')+P('M1070 592L1082 400H1118L1130 592Z','#fff')+P('M1078 470L1080 430H1120L1122 470ZM1073 546L1076 508H1124L1127 546Z','#e8323c')+P('M1100 400H1118L1130 592H1108Z','#0b3c4c','opacity=".13"')+P('M1076 400h48v-8h-48ZM1086 392v-28h28v28Z','#24323c')+P('M1092 390v-24h16v24Z','#ffe27a')+P('M1080 364L1100 342L1120 364Z','#e8323c')],
 [.55,()=>B(640,300,'#1f8ba3')+hill(650,7,'#47b6bf',5)+hill(668,6,'#f3dfa8',4)+B(676,200,'#f3dfa8')+rep(5,i=>{const x=i*320+90;return P(`M${x} 682L${x+44} 560L${x+52} 562L${x+10} 684Z`,'#a5713f')+P(`M${x-46} 584C${x-20} 520 ${x+100} 500 ${x+146} 590C${x+110} 570 ${x+90} 570 ${x+70} 582C${x+50} 562 ${x+26} 562 ${x+10} 578C${x-8} 566 ${x-28} 570 ${x-46} 584Z`,i%2?'#ff5a36':'#f7c23c')})],
 [1,()=>L(`M0 612H1601M0 650H1601`,'#fff',8)+rep(10,i=>P(`M${i*160+30} 596h16v110h-16Z`,'#fff')+P(`M${i*160+40} 596h6v110h-6Z`,'#bcd3d6'))+B(700,500,'#d79a5b')+B(700,10,'#f0bd80')+rep(20,i=>P(`M${i*80} 710h4l-26 90h-6Z`,'#a86f3a'))+B(798,14,'#8d5a2e')+B(812,400,'#35747a')]],
 fg:[[1.5,()=>rep(3,i=>{const x=i*533+120;return `<g transform="translate(${x} 1000)">`+rep(7,j=>P(`M${j*13-40} 0C${j*15-44} -90 ${j*26-78} -${130+j%3*30} ${j*34-110} -${150+j%3*34}C${j*26-60} -100 ${j*14-26} -60 ${j*13-28} 0Z`,j%2?'#1d6a5c':'#2c8a70'))+'</g>'})]]},

{km:42,ink:'#fff',sky:['#1b1147','#54248a','#ff6f91'],pal:pal({w:'#e9e2ff',ws:'#9d8fd6',bl:'#ff9d3c',bp:'#ec6a55',bk:'#1a1436',lg:'#f27a4b',lgd:'#a8425a',fr:'#2ee6c8',fd:'#1a9a9a',tr:'#110b2e',mt:'#8b80c4',sk:'#ffc7a8'}),gear:'helmet lamp',
 fix:[[.82,.42,C(0,0,64,'#fff1cf')+C(-18,-12,12,'#ecd6b4')+C(20,18,17,'#ecd6b4')]],
 bg:[[.02,()=>stars(80)],
 ...[[.08,'#7a3a9c','#ffb3a0',330,24,70],[.2,'#43217a','#ffcf70',430,17,96],[.42,'#24124f','#ffe08a',360,12,120]].map(([k,c,wc,h,n,w])=>[k,()=>{let d='',o='';const s=T/n;for(let i=0;i<n;i++){const x=i*s,H=h*R(.4,1),W=w*R(.8,1.05),y=G-H,t=R();o+=P(`M${f(x)} ${G}V${f(y)}${t<.25?`l${f(W/2)} -46l${f(W/2)} 46`:t<.5?`h${f(W*.3)}v-26h${f(W*.4)}v26h${f(W*.3)}`:t<.6?`h${f(W/2-2)}v-70h4v70h${f(W/2-2)}`:`h${f(W)}`}V${G}Z`,c);for(let a=x+12;a<x+W-14;a+=20)for(let b=y+16;b<G-24;b+=26)if(R()<.42)d+=`M${f(a)} ${f(b)}h9v13h-9Z`}return o+B(G-40,60,c)+P(d,wc)}]),
 [1,()=>rep(4,i=>{const x=i*400+60;return P(`M${x+66} 330L${x-90} 700H${x+230}Z`,'#ffe9a8','opacity=".13"')+P(`M${x-5} 700V330q0 -24 26 -24h50v9h-46q-20 0 -20 18V700Z`,'#120a30')+P(`M${x+42} 312h52l8 16h-68Z`,'#ffe9a8')})+L('M0 640H1601','#120a30',7)+rep(20,i=>L(`M${i*80+8} 640V700`,'#120a30',5))+B(700,500,'#2b1a5c')+B(700,9,'#ff7f9a')+rep(8,i=>P(`M${i*200+20} 770h110l-8 13h-110Z`,'#ffe08a'))+B(836,400,'#1a0f40')+rep(26,()=>L(`M${f(R(T))} ${f(R(860,1100))}h${f(R(30,120))}`,R()<.5?'#ff6f91':'#2ee6c8',4,'opacity=".5"'))]],
 fg:[[1.6,()=>rep(2,i=>P(`M${i*800+200} 1200V850h12V1200Z`,'#0d0724')+P(`M${i*800+130} 850h150q14 0 14 14v24h-178v-24q0 -14 14 -14Z`,'#0d0724'))]]},

{km:3000,ink:'#4a1410',sky:['#f9703e','#ffae57','#ffe3a1'],pal:pal({w:'#fff6e0',ws:'#eab98a',bl:'#f98d1d',bp:'#d9502a',bk:'#4a2018',lg:'#e5602a',lgd:'#a83a1a',fr:'#0f8b8d',fd:'#0a5a63',tr:'#3b1a16',mt:'#9c6a50',wire:'#4a1410'}),gear:'shades',part:'dust',
 fix:[[.7,.46,C(0,0,210,'#fff0bd','opacity=".35"')+C(0,0,140,'#fff4cf')]],
 bg:[[.06,()=>rep(4,i=>{const x=i*400+R(40),w=R(180,280),h=R(110,200);return P(`M${f(x-30)} 640L${f(x)} ${f(610-h)}h${f(w*.3)}l8 26h${f(w*.4)}l10 -14h${f(w*.2)}L${f(x+w+40)} 640Z`,'#e87a4a')+P(`M${f(x+w*.55)} ${f(636-h)}h${f(w*.18)}l10 -14h${f(w*.2)}L${f(x+w+40)} 640H${f(x+w*.6)}Z`,'#cf5a3c')})+B(600,300,'#eb8f54')],
 [.2,()=>hill(610,34,'#f0a35e',2)],[.45,()=>hill(655,28,'#e08a48',3)+rep(4,i=>{const x=i*400+R(60,200),s=R(.6,1);return `<g transform="translate(${f(x)} 670) scale(${f(s)})">`+L('M0 20V-150M0 -50H-44V-100M0 -76H40V-128','#2f7a5a',30)+L('M7 16V-148M46 -80V-126','#1f5a48',9)+'</g>'})],
 [1,()=>hill(690,9,'#c96f36',4)+B(700,500,'#6b3a35')+B(700,9,'#f6c47c')+rep(8,i=>P(`M${i*200+20} 766h120l-10 14h-120Z`,'#ffdf9a'))+hill(842,8,'#dd8a45',5)+rep(16,()=>E(R(T),R(880,1120),R(8,26),R(4,10),'#b9632f'))]],
 fg:[[1.5,()=>rep(3,i=>{const x=i*533+260;return P(`M${x} 1010C${x-20} 930 ${x+30} 890 ${x+80} 900C${x+140} 880 ${x+180} 950 ${x+170} 1010Z`,'#8a3f28')+P(`M${x+90} 900C${x+140} 880 ${x+180} 950 ${x+170} 1010H${x+100}C${x+130} 960 ${x+120} 920 ${x+90} 900Z`,'#662a20')})]]},

{km:6000,ink:'#122a58',sky:['#6f9be0','#b9c8f2','#ffd3d6'],pal:pal({w:'#fffef9',ws:'#a9bbe4',bl:'#ffab36',bp:'#f57a4a',bk:'#22305c',fr:'#f2b705',fd:'#b57a00',tr:'#1b2850',mt:'#6a7bb0',wire:'#122a58'}),gear:'beanie scarf',part:'snow',
 fix:[[.2,.5,C(0,0,70,'#fff5e6','opacity=".9"')]],
 bg:[[.05,()=>peaks(640,420,'#93a9df','#7c93d0','#fff',4)],[.13,()=>peaks(670,330,'#5f7cc2','#4a65ab','#f4f7ff',5)],[.32,()=>hill(640,26,'#dfe8fb',2)],
 [.55,()=>rep(16,i=>{const x=i*100+R(-20,30),h=R(120,210),y=690;return P(`M${f(x-5)} ${y+20}v-40h10v40Z`,'#3a2f4a')+rep(3,j=>P(`M${f(x-h*.28+j*7)} ${f(y-h*.22*j-12)}L${f(x)} ${f(y-h*.22*j-h*.5)}L${f(x+h*.28-j*7)} ${f(y-h*.22*j-12)}Z`,'#1e4a6a')+P(`M${f(x-h*.13)} ${f(y-h*.22*j-h*.28)}L${f(x)} ${f(y-h*.22*j-h*.5)}L${f(x+h*.13)} ${f(y-h*.22*j-h*.28)}L${f(x)} ${f(y-h*.22*j-h*.22)}Z`,'#f4f7ff'))})+hill(686,12,'#eef3ff',3)],
 [1,()=>B(700,500,'#c3d2f4')+B(700,12,'#fff')+rep(20,()=>L(`M${f(R(T))} ${f(R(730,790))}h${f(R(40,150))}`,'#9db2e4',5))+hill(826,12,'#f7f9ff',4)+rep(12,()=>L(`M${f(R(T))} ${f(R(880,1100))}q40 -12 90 0`,'#c9d6f5',5))]],
 fg:[[1.5,()=>rep(3,i=>{const x=i*533+80;return P(`M${x} 1030C${x+20} 900 ${x+130} 870 ${x+200} 930C${x+260} 910 ${x+300} 980 ${x+300} 1030Z`,'#fff')+P(`M${x+190} 1030C${x+230} 990 ${x+220} 950 ${x+200} 930C${x+260} 910 ${x+300} 980 ${x+300} 1030Z`,'#b4c5ee')})]]},

{km:11000,ink:'#fff',sky:['#15a5b5','#0a6d92','#063a63'],pal:pal({w:'#dcf6f2',ws:'#6fb5c4',bl:'#f5b44a',bp:'#e2795a',bk:'#0b2f4c',lg:'#f08a55',lgd:'#9e4c55',fr:'#ff5d73',fd:'#b03360',tr:'#062642',mt:'#5a9db0',sk:'#ffe0b0'}),gear:'snorkel',part:'bub',slow:1,
 fix:[[.5,0,P('M-300 0L-620 1500H-420L-190 0ZM-60 0L-160 1500H70L60 0ZM210 0L420 1500H640L320 0Z','#c9fff2','opacity=".11"')]],
 bg:[[.05,()=>P('M300 330C420 240 640 250 760 330C800 350 840 330 880 290C876 330 886 350 916 372C870 376 830 382 780 384C660 430 420 440 300 330Z','#0b5f86')+P('M330 350C440 420 640 420 760 386C640 400 450 400 330 350Z','#2b84a4')+C(372,326,5,'#cfeff2')+hill(600,40,'#0a5a80',2)],
 [.16,()=>rep(26,i=>{const x=(i%7)*52+300+R(20)+(i>13?760:0),y=R(80,460);return `<g transform="translate(${f(x)} ${f(y)}) scale(${f(R(.28,.5))})">${fishS('#7fd6d2','#4aa9b5')}</g>`})+hill(640,26,'#0a4c70',3)],
 [.42,()=>rep(12,i=>{const x=i*133+R(40),h=R(170,380);let d=`M${f(x)} 710`;for(let y=0;y<h;y+=40)d+=`q${(y/40)%2?26:-26} -20 0 -40`;return `<g class="sway">${L(d,i%2?'#148a78':'#0f6d6d',18)}</g>`})+hill(672,16,'#0d3f60',3)],
 [1,()=>B(700,500,'#d6b988')+B(700,10,'#f4e0b4')+rep(6,i=>{const x=i*267+R(40,120),c=['#ff7a8a','#ffb03c','#b57bea'][i%3];return i%2?L(`M${f(x)} 704V640M${f(x)} 676L${f(x-30)} 640V610M${f(x)} 660L${f(x+30)} 624V590M${f(x)} 650V600`,c,16):P(`M${f(x-50)} 704C${f(x-60)} 640 ${f(x+60)} 640 ${f(x+50)} 704Z`,c)+L(`M${f(x-26)} 700C${f(x-26)} 664 ${f(x-6)} 660 ${f(x-6)} 660M${f(x+20)} 700C${f(x+22)} 676 ${f(x+12)} 664 ${f(x+12)} 664`,'#fff',4,'opacity=".5"')})+rep(26,()=>L(`M${f(R(T))} ${f(R(730,1100))}q30 -10 60 0t60 0`,'#b8945f',4))]],
 fg:[[1.5,()=>rep(3,i=>{const x=i*533+200;return `<g class="sway">`+rep(5,j=>L(`M${x+j*24} 1040q${j%2?30:-30} -50 0 -100t0 -${40+j*13%50}`,'#083a4f',15))+'</g>'})]]},

{km:384400,ink:'#fff',sky:['#05060f','#0d1126','#232a48'],pal:pal({w:'#ffffff',ws:'#8f9bbd',bl:'#ffb52e',bp:'#ff7d45',bk:'#1c2238',fr:'#ff5a36',fd:'#ab2f1b',tr:'#10131f',mt:'#a5aec6'}),gear:'bubble',part:'dust',hop:1,
 fix:[[.82,.52,C(0,0,142,'#7fc8ff','opacity=".22"')+C(0,0,120,'#2b7fd0')+P('M-70 -60C-30 -100 30 -90 20 -56C40 -30 -10 -26 -16 0C-40 14 -86 -20 -70 -60ZM30 6C70 -10 100 20 80 56C60 90 30 80 34 50C16 40 10 18 30 6ZM-60 44C-36 36 -22 60 -40 78C-60 80 -74 62 -60 44Z','#59b26a')+L('M-96 -8C-50 -26 -10 16 50 -14M-60 82C-20 64 20 92 64 74M-20 -84C10 -76 50 -84 74 -70','#fff',10,'opacity=".85"')+P('M0 -120A120 120 0 0 1 0 120A150 150 0 0 0 0 -120Z','#05060f','opacity=".6"')]],
 bg:[[.01,()=>stars(170)],[.1,()=>hill(610,60,'#5d6480',2)],[.3,()=>hill(655,32,'#7f87a3',3)+rep(6,()=>E(R(T),R(680,694),R(30,70),8,'#666e8a'))],
 [1,()=>B(700,500,'#b9bfd1')+B(700,9,'#eef0f8')+rep(17,i=>{const x=i*94+R(40),y=R(740,1100),r=R(24,80);return E(x,y,r,r*.28,'#8b92ab')+E(x,y+r*.07,r*.86,r*.2,'#a3aac0')})+P('M1200 702V480h6V702Z','#eef0f8')+P('M1206 484h120v76h-120Z','#ff5a36')+`<g transform="translate(1268 522) scale(.8)">${fishS('#fff','#ffd2c4')}</g>`]],
 fg:[[1.5,()=>rep(3,i=>{const x=i*533+300;return P(`M${x} 1020L${x+26} 936L${x+90} 900L${x+160} 930L${x+190} 1020Z`,'#6d748f')+P(`M${x+90} 900L${x+160} 930L${x+190} 1020H${x+110}Z`,'#444b66')})]]},

{km:1.4e9,ink:'#fff',sky:['#1c0b2e','#4a1c4d','#a8475a'],pal:pal({w:'#fff3e4',ws:'#c391a6',bl:'#ffbe3d',bp:'#ff7a4f',bk:'#2c1230',fr:'#5ce0d8',fd:'#2a8f9d',tr:'#1c0b26',mt:'#d0a5b0'}),gear:'bubble',part:'ice',
 fix:[[.24,.99,'<g transform="scale(1.15)">'+C(0,0,330,'#f3c98b')+['#e8b06d,-190,60','#d8925c,-90,44','#f9dda8,-30,50','#dd9d63,60,56','#c67c55,150,60'].map(s=>{const[c,y,h]=s.split(',').map((v,i)=>i?+v:v),a=Math.sqrt(330**2-y*y),q=y+h,b=Math.sqrt(330**2-q*q);return P(`M${f(-a)} ${y}Q0 ${y+34} ${f(a)} ${y}A330 330 0 0 1 ${f(b)} ${q}Q0 ${q+34} ${f(-b)} ${q}A330 330 0 0 1 ${f(-a)} ${y}Z`,c)}).join('')+P('M60 -324A330 330 0 0 1 60 324A420 420 0 0 0 60 -324Z','#3a1440','opacity=".45"')+'</g>'],[.86,.42,C(0,0,34,'#ffe7c9')+P('M6 -33A34 34 0 0 1 6 33A46 46 0 0 0 6 -33Z','#b87a80')]],
 bg:[[.01,()=>stars(150,'#ffe9dc')],[.12,()=>B(610,12,'#f6cf9e')+B(622,22,'#c98a7c')+B(644,8,'#6b2f55')],[.35,()=>B(650,16,'#ffe2b8')+B(666,40,'#dba184')+rep(50,()=>E(R(T),R(640,692),R(3,9),R(2,6),'#fff3dc'))],
 [1,()=>B(700,500,'#8d4a66')+B(700,40,'#ffe9c9')+B(740,46,'#e6b48f')+B(786,14,'#5a2650')+B(800,60,'#c98a7c')+B(860,20,'#f1c79c')+B(880,90,'#a55f6e')+rep(60,()=>{const x=f(R(T)),y=f(R(712,1080)),s=R(5,20);return P(`M${x} ${y}l${f(s)} ${f(-s*.7)}l${f(s)} ${f(s*.4)}l${f(-s*.3)} ${f(s*.8)}h${f(-s*1.3)}Z`,R()<.6?'#fffaf0':'#6d3358')})]],
 fg:[[1.6,()=>rep(5,i=>{const x=i*320+R(80),y=R(900,1000),s=R(30,60);return P(`M${f(x)} ${f(y)}l${f(s)} ${f(-s*.8)}l${f(s*1.1)} ${f(s*.4)}l${f(s*.1)} ${f(s*.9)}l${f(-s*1.4)} ${f(s*.4)}Z`,'#fff1dc')+P(`M${f(x+s)} ${f(y-s*.8)}l${f(s*1.1)} ${f(s*.4)}l${f(s*.1)} ${f(s*.9)}l${f(-s*.9)} ${f(-s*.3)}Z`,'#c98a90')})]]},

{km:null,ink:'#1230d8',sky:['#fff','#fff','#fff'],pal:pal({wire:'#1230d8'}),gear:'',wire:1,
 fix:[],
 bg:[[.3,()=>{let d='';for(let x=0;x<T;x+=40)d+=`M${x} -1000V700`;for(let y=-1000;y<=700;y+=40)d+=`M0 ${y}H1601`;return L(d,'#dfe4fb',1.5)}],
 [.5,()=>{const t=['<svg viewBox="0 0 1600 900">','<path d="M40 -455C85 -440 92 -375 60 -335Z"/>','<circle r="100" class="wheel"/>','<g transform="rotate(θ)">','knee = hip + L₁·(cos α, sin α)','<path d="M36 14L232 31C190 66 90 86 30 40Z"/>','</svg>'];return t.map((s,i)=>`<text x="${(i*410)%1600}" y="${[190,300,430,570,-90,-250,-400][i]}" font-family="ui-monospace,Menlo,monospace" font-size="24" fill="#8f9df0">${s.replace(/&/g,'&amp;').replace(/</g,'&lt;')}</text>`).join('')}],
 [1,()=>B(700,600,'#fff')+L('M0 700H1601','#1230d8',4)+rep(40,i=>L(`M${i*40} 700v${i%5?12:26}`,'#1230d8',3))+rep(8,i=>`<text x="${i*200+8}" y="752" font-family="ui-monospace,Menlo,monospace" font-size="22" fill="#1230d8">${i*200}</text>`)]],
 fg:[]}
];

/* ---------- 搭場景 ---------- */
let defs='',bgs='',fgs='';
S.forEach((s,i)=>{
 const lay=(a,q)=>a.map(([k,fn],j)=>`<g class="l" data-k="${k}"><g id="t${i}${q}${j}">${fn()}</g>${[1,2].map(n=>`<use href="#t${i}${q}${j}" x="${n*T}"/>`).join('')}</g>`).join('');
 defs+=`<linearGradient id="s${i}" x1="0" y1="0" x2="0" y2="1">${s.sky.map((c,j)=>`<stop offset="${j/2}" stop-color="${c}"/>`).join('')}</linearGradient>`;
 const [first,...rest]=s.bg;
 bgs+=`<g id="b${i}" style="display:none"><rect class="sky" x="-5" fill="url(#s${i})"/>${s.fix.length&&s.bg[0][0]<=.02?lay([first],'z'):''}${s.fix.map(([x,y,g])=>`<g class="fx" data-x="${x}" data-y="${y}">${g}</g>`).join('')}${lay(s.fix.length&&s.bg[0][0]<=.02?rest:s.bg,'b')}</g>`;
 const pc={snow:['#fff',46],bub:['#d9fffa',26],dust:[i==2?'#f6c47c':'#e8eaf4',16],ice:['#fff3dc',22]}[s.part];
 fgs+=`<g id="f${i}" style="display:none">${lay(s.fg,'f')}<g class="pt">${pc?rep(pc[1],()=>s.part=='bub'?`<circle r="1" fill="${pc[0]}" fill-opacity=".25" stroke="${pc[0]}" stroke-width=".22"/>`:`<circle r="1" fill="${pc[0]}"/>`):''}</g></g>`;
});
$('defs').insertAdjacentHTML('beforeend',defs);$('bgs').innerHTML=bgs;$('fgs').innerHTML=fgs;
const SC=S.map((s,i)=>({b:$('b'+i),f:$('f'+i),l:[...$('b'+i).querySelectorAll('.l'),...$('f'+i).querySelectorAll('.l')].map(e=>[e,+e.dataset.k]),
 p:[...$('f'+i).querySelectorAll('.pt circle')].map((e,j)=>({e,a:R(),b:R(),c:R(),s:R(.5,1)}))}));

/* ---------- 鵜鶘與腳踏車：原點在車下地面，向上為負 ---------- */
const BB=[-20,-88],RA=[-150,-100],FA=[162,-100],GRIP=[80,-303],CR=47,RING=27,COG=11,RATIO=RING/COG;
const spokes=rep(9,i=>{const a=i/9*2*Math.PI,b=a+.32;return `M${f(8*Math.cos(a))} ${f(8*Math.sin(a))}L${f(88*Math.cos(b))} ${f(88*Math.sin(b))}M${f(8*Math.cos(a+.3))} ${f(8*Math.sin(a+.3))}L${f(88*Math.cos(b-.3))} ${f(88*Math.sin(b-.3))}`});
const wheel=(c,n)=>`<g transform="translate(${c})"><g data-r="${n}"><circle r="96" class="ln tr" stroke-width="13"/><circle r="87" class="ln mt" stroke-width="4"/><path d="${spokes}" class="ln mt" stroke-width="1.8"/><circle r="8" style="fill:var(--mt)"/><path d="M0 -87v14" class="ln fr" stroke-width="6"/></g></g>`;
const foot='<path class="lg" d="M-13 -20C-6 -26 6 -22 8 -12C24 -8 42 0 50 8C40 13 30 9 24 12C14 14 4 10 -4 12C-14 12 -20 2 -13 -20Z"/><path class="ln lgd" stroke-width="2.5" d="M4 -6L40 7M0 -4L20 9"/>';
const pel=(id)=>`<g id="${id}" style="display:none"><g class="p"><g data-r="root">
<g class="art">
<path data-r="beam" d="M206 -262L900 -420V60Z" fill="url(#beam)"/>
<g data-r="legF" opacity=".95"><path data-r="crF" class="ln mt" stroke-width="10"/><path data-r="pdF" class="ln tr" stroke-width="9"/><path data-r="shF" class="ln lgd" stroke-width="13"/><path data-r="thF" class="ws"/><g data-r="ftF" style="--lg:var(--lgd)">${foot}</g></g>
${wheel(RA,'wR')}${wheel(FA,'wF')}
<path class="ln fd" stroke-width="7" d="M-258 -118C-256 -186 -206 -216 -146 -214C-112 -212 -84 -198 -66 -176M268 -128C258 -186 208 -214 164 -212C140 -211 118 -202 102 -190"/>
<path class="ln fd" stroke-width="8" d="M${RA}L${BB}M${RA}L-60 -226"/>
<path class="ln mt" stroke-width="9" d="M-60 -226L-70 -266"/>
<path class="ln fr" stroke-width="13" d="M${BB}L-60 -228M${BB}L124 -222M-58 -222L112 -250"/>
<path class="ln" stroke="#fff" stroke-opacity=".45" stroke-width="3" d="M-46 -227L98 -251M2 -112L108 -210"/>
<path class="ln fr" stroke-width="12" d="M124 -222C130 -190 134 -150 ${FA}"/><path class="ln fd" stroke-width="17" d="M112 -262L124 -218"/>
<path data-r="chain" class="ln tr" stroke-width="5" stroke-dasharray="6 3.4" style="stroke-linecap:butt" d="M${BB[0]} ${BB[1]-RING}L${RA[0]} ${RA[1]-COG}A${COG} ${COG} 0 0 0 ${RA[0]} ${RA[1]+COG}L${BB[0]} ${BB[1]+RING}A${RING} ${RING} 0 0 0 ${BB[0]} ${BB[1]-RING}"/>
<g transform="translate(${BB})"><g data-r="ring"><circle r="22" class="ln mt" stroke-width="6"/><path class="ln mt" stroke-width="5" d="M0 0V-20M0 0L17 10M0 0L-17 10"/></g></g>
<path style="fill:var(--bk)" d="M-122 -274C-104 -288 -56 -280 -22 -274C-14 -272 -16 -264 -26 -264C-60 -262 -72 -252 -92 -252C-114 -252 -128 -262 -122 -274Z"/>
<path class="ln mt" stroke-width="8" d="M112 -262L104 -298M150 -300C130 -318 112 -310 66 -300"/>
<path style="fill:#c98d4e" d="M140 -300H222L210 -232H152Z"/><path class="ln" stroke="#8d5a2c" stroke-width="3" d="M143 -282H219M147 -264H216M150 -247H212M162 -300L168 -232M182 -300V-232M202 -300L196 -232"/><path class="ln" stroke="#e4b071" stroke-width="7" d="M138 -300H224"/>
<path style="fill:#5aa9c4" d="M172 -302C170 -326 176 -340 182 -350L166 -366C180 -368 190 -364 194 -358C200 -368 212 -372 222 -368L204 -348C206 -334 204 -318 200 -302Z"/><path style="fill:#3b7f9d" d="M190 -302C194 -320 194 -336 190 -350L204 -348C206 -334 204 -318 200 -302Z"/>
<circle data-r="lampB" cx="214" cy="-262" r="13" fill="#fff0b0"/>
<g data-r="body">
 <path class="bk" d="M-140 -352L-226 -362L-212 -345L-230 -334L-208 -322L-216 -306L-120 -300Z"/><path class="ws" d="M-130 -362L-198 -350L-186 -338L-200 -326L-120 -298Z"/>
 <path class="w solid" d="M40 -458C92 -444 98 -376 64 -334C32 -292 -50 -270 -105 -288C-134 -298 -156 -314 -172 -332C-150 -372 -60 -456 40 -458Z"/>
 <path class="ws" d="M80 -362C66 -300 -30 -268 -105 -288C-134 -298 -156 -314 -172 -332C-110 -300 20 -300 80 -362Z"/>
</g>
<path data-r="scB" style="fill:#d92b4b"/>
<path data-r="neck" class="w solid"/><path data-r="neckS" class="ws"/>
<path data-r="scN" class="ln" stroke="#f2405f" stroke-width="30"/><path data-r="scN2" class="ln" stroke="#ffd9dd" stroke-width="5"/>
<g data-r="head">
 <path data-r="crest" class="w" d="M-14 -22L-60 -20L-34 -8L-62 6L-30 6L-50 24L-14 18Z"/>
 <g data-r="jaw"><path data-r="pouch" class="bp solid"/><path data-r="pouchS" fill="#000" opacity=".13"/><g data-r="fishIn" opacity=".4"></g><path data-r="pl" class="ln" stroke="#fff" stroke-opacity=".4" stroke-width="3"/><path class="ln" style="stroke:var(--bl)" stroke-width="6" d="M36 13L230 31"/></g>
 <path class="w solid" d="M-28 10C-34 -24 -6 -40 18 -34C40 -30 52 -16 56 -2L50 14C32 30 -12 34 -28 10Z"/>
 <path class="ws" d="M-28 10C-10 20 24 20 50 14C32 30 -12 34 -28 10Z"/>
 <g data-r="bill"><path class="bl solid" d="M38 -18C100 -12 180 0 244 20C256 25 257 40 249 46C245 38 240 33 231 32C160 25 90 19 38 14C30 4 30 -8 38 -18Z"/><path d="M60 -6C120 0 180 8 236 23" class="ln" stroke="#fff" stroke-opacity=".5" stroke-width="5"/><path d="M231 17C250 20 258 34 249 46C245 38 240 33 231 32Z" style="fill:var(--lgd)"/><path d="M66 3l16 2" class="ln lgd" stroke-width="3"/></g>
 <path style="fill:var(--sk)" d="M2 -8C4 -24 24 -28 44 -16C50 -8 46 6 34 8C18 12 2 6 2 -8Z"/>
 <circle cx="22" cy="-8" r="8" fill="#17212b"/><circle cx="25" cy="-11" r="2.8" fill="#fff"/><path data-r="lid" style="fill:var(--sk)" d="M12 -18H33V3H12Z"/>
 <g data-g="shades"><path d="M-22 -14L50 -18" class="ln" stroke="#22130f" stroke-width="6"/><path d="M0 -22H48C50 -2 40 12 24 12C8 12 0 -2 0 -22Z" fill="#22130f"/><path d="M8 -16L22 -16L14 2Z" fill="#ff9c5a" opacity=".8"/></g>
 <g data-g="helmet"><path d="M-36 -10C-40 -58 10 -74 48 -42C56 -34 58 -26 56 -22C30 -30 0 -22 -36 -10Z" fill="#ff4f81"/><path d="M-24 -30C-14 -52 6 -56 14 -56M4 -30C8 -44 22 -50 32 -50" class="ln" stroke="#8f1f55" stroke-width="6"/><path d="M-20 -14L-6 26" class="ln" stroke="#1a1436" stroke-width="4"/></g>
 <g data-g="beanie"><path d="M-34 -10C-40 -62 34 -78 48 -26Z" fill="#1f6fd1"/><path d="M-30 -36C-10 -44 20 -54 38 -48L46 -36C20 -40 -10 -30 -34 -20Z" fill="#fff"/><path d="M-36 -8L50 -26" class="ln" stroke="#134a94" stroke-width="15"/><circle cx="0" cy="-66" r="14" fill="#fff"/></g>
 <g data-g="snorkel"><path d="M-10 14C-50 20 -46 -40 -44 -96" class="ln" stroke="#ff5d73" stroke-width="10"/><path d="M-44 -96V-78" class="ln" stroke="#fff" stroke-width="10"/><path d="M-28 -8H6" class="ln" stroke="#0b2f4c" stroke-width="8"/><rect x="0" y="-28" width="52" height="38" rx="14" fill="#bff6ff" fill-opacity=".35" stroke="#0b2f4c" stroke-width="7"/></g>
 <g data-g="bubble"><ellipse cx="104" cy="16" rx="188" ry="118" fill="#cfe8ff" fill-opacity=".16" stroke="#fff" stroke-width="5" stroke-opacity=".85"/><path d="M-46 -34C-10 -76 50 -86 92 -84" class="ln" stroke="#fff" stroke-width="9" opacity=".85"/><path d="M250 52C236 70 214 80 190 88" class="ln" stroke="#fff" stroke-width="6" opacity=".6"/></g>
</g>
<g data-r="legN"><path data-r="crN" class="ln mt" stroke-width="11"/><path data-r="pdN" class="ln tr" stroke-width="10"/><path data-r="shN" class="ln lgs" stroke-width="14"/><path data-r="thN" class="w solid"/><path data-r="thS" class="ws"/><g data-r="ftN">${foot}</g></g>
<g data-r="wing"><path class="bk" d="M-120 -372L-206 -326L-172 -324L-190 -306L-146 -312L-152 -294L-60 -318Z"/><path class="ws" d="M44 -436C10 -452 -80 -416 -158 -334C-140 -330 -128 -332 -116 -336C-114 -326 -100 -324 -84 -330C-80 -318 -62 -318 -46 -326C-38 -316 -20 -318 -4 -330C30 -348 60 -390 44 -436Z"/><path class="w solid" d="M46 -440C6 -458 -76 -420 -130 -356C-112 -354 -100 -358 -92 -362C-84 -350 -66 -352 -56 -360C-46 -348 -28 -350 -18 -360C24 -366 62 -400 46 -440Z"/></g>
<path data-r="arm" class="w solid"/><path data-r="armS" class="ws"/><path data-r="hand" class="bk"/>
</g>
<g class="rig"><path data-r="bn" class="bn"/><path data-r="hd" class="hd"/><g data-r="jts"></g><g data-r="hps"></g></g>
</g></g></g>`;
$('pels').innerHTML=pel('pA')+pel('pB');
const mk=id=>{const g=$(id),r={};g.querySelectorAll('[data-r]').forEach(e=>r[e.dataset.r]=e);r.g=g;r.p=g.querySelector('.p');r.gear=[...g.querySelectorAll('[data-g]')];r.sc=-1;
 r.jts.innerHTML=rep(11,()=>'<circle class="jt" r="7"/>');r.hps.innerHTML=rep(4,()=>'<rect class="hp" x="-6" y="-6" width="12" height="12"/>');
 r.fishIn.innerHTML=rep(5,i=>`<g>${fishS('#5a1d10','#5a1d10')}</g>`);return r};
const PEL=[mk('pA'),mk('pB')],set=(e,k,v)=>e.setAttribute(k,v),show=(e,v)=>{const d=v?'':'none';if(e.style.display!==d)e.style.display=d};
const dress=(r,i)=>{const w=S[i].wire||xray;if(r.sc===i&&r.wr===w)return;r.sc=i;r.wr=w;const s=S[i];for(const k in s.pal)r.p.style.setProperty('--'+k,s.pal[k]);r.p.classList.toggle('wire',!!w);
 r.gear.forEach(e=>show(e,s.gear.includes(e.dataset.g)));const lamp=s.gear.includes('lamp');show(r.beam,lamp&&!w);show(r.lampB,lamp);for(const k of['scB','scN','scN2'])show(r[k],s.gear.includes('scarf'))};

/* ---------- 狀態 ---------- */
let W=1600,H=900,Y0=0,PX=800,PS=1,cur=0,D=400,warp=null,v=0,ph=0,playing=!matchMedia('(prefers-reduced-motion:reduce)').matches,fast=false,xray=false;
let open=0,openT=0,sag=24,sagV=0,fishN=0,eaten=0,gulp=-1,lastTap=-99,bark=0,time=0,blink=3,lean=0,fish=null,nextFish=3,ding=0;
const size=()=>{const w=innerWidth||800,h=innerHeight||600,a=w/h;if(a>=1.3){H=900;W=900*a}else{W=740+Math.max(0,a-.45)*506;H=W/a}
 const u=W/w,bot=G+Math.max(200,138*u);Y0=bot-H;PX=W*(a>1.3?.45:.445);PS=a>=1.3?cl((G-Y0-20)/690,.5,1):1;
 set($('stage'),'viewBox',`0 ${f(Y0)} ${f(W)} ${f(H)}`);
 document.querySelectorAll('.sky').forEach(e=>{set(e,'y',Y0-5);set(e,'width',W+10);set(e,'height',G-Y0+10)});
 document.querySelectorAll('.fx').forEach(e=>set(e,'transform',`translate(${f(W*e.dataset.x)} ${f(Y0+e.dataset.y*(a<1&&e.dataset.y<.9?.62:1)*(G-Y0))}) scale(${f(cl(W/1300,.6,1.1))})`));draw(0)};

const ik=(h,p,a,b)=>{const dx=p[0]-h[0],dy=p[1]-h[1],d=Math.min(Math.hypot(dx,dy),a+b-.5),t=Math.atan2(dy,dx),A=Math.acos(cl((a*a+d*d-b*b)/(2*a*d),-1,1));return[h[0]+a*Math.cos(t-A),h[1]+a*Math.sin(t-A)]};
const taper=(p,q,a,b)=>{const t=Math.atan2(q[1]-p[1],q[0]-p[0]),s=Math.sin(t),c=Math.cos(t);return `M${f(p[0]+s*a)} ${f(p[1]-c*a)}L${f(q[0]+s*b)} ${f(q[1]-c*b)}A${b} ${b} 0 0 1 ${f(q[0]-s*b)} ${f(q[1]+c*b)}L${f(p[0]-s*a)} ${f(p[1]+c*a)}A${a} ${a} 0 0 1 ${f(p[0]+s*a)} ${f(p[1]-c*a)}Z`};
const bez=(p,t)=>{const u=1-t,a=u*u*u,b=3*u*u*t,c=3*u*t*t,d=t*t*t;return[a*p[0][0]+b*p[1][0]+c*p[2][0]+d*p[3][0],a*p[0][1]+b*p[1][1]+c*p[2][1]+d*p[3][1]]};
let mouth=[900,200],rearY=0;
function pose(r,i){
 const s=S[i],cr=ph/RATIO,n=v/330,dist=D+cur*SEG;
 let hop=0,tilt=0;if(s.hop){const t=(time%3.2)/3.2;hop=t<.8?4*(t/.8)*(1-t/.8)*(s.hop*95)*cl(n,0,1.2):0;tilt=hop?-(1-2*t/.8)*7*cl(n):0}
 const rough=[1.6,1,2.2,2.6,2,0,1.2,0][i],by=(Math.sin(dist*.05)+Math.sin(dist*.083+1))*rough*cl(n),by2=(Math.sin(dist*.05+15)+Math.sin(dist*.083+27))*rough*cl(n);
 const pit=Math.atan2(by2-by,312)*57.3+tilt,Y=G+24-hop+(by+by2)/2;
 set(r.root,'transform',`translate(${f(PX)} ${f(Y)}) scale(${PS.toFixed(3)}) rotate(${pit.toFixed(2)})`);
 const deg=ph*57.2958;set(r.wR,'transform',`rotate(${f(deg%360)})`);set(r.wF,'transform',`rotate(${f((deg+40)%360)})`);set(r.ring,'transform',`rotate(${f(cr*57.2958%360)})`);set(r.chain,'stroke-dashoffset',f(cr*RING%9.4));
 const bob=Math.sin(cr*2)*3*cl(n,0,1.4),rot=lean*9+Math.sin(cr)*1.1,rr=rot/57.3,hb=[-70,-275],tf=(x,y)=>[hb[0]+(x-hb[0])*Math.cos(rr)-(y-hb[1])*Math.sin(rr),hb[1]+bob+(x-hb[0])*Math.sin(rr)+(y-hb[1])*Math.cos(rr)];
 const bt=`translate(0 ${f(bob)}) rotate(${rot.toFixed(2)} ${hb})`;set(r.body,'transform',bt);set(r.wing,'transform',bt);
 const J=[];let bones='';
 for(const [q,o] of [['F',Math.PI],['N',0]]){const a=cr+o,p=[BB[0]+CR*Math.cos(a),BB[1]+CR*Math.sin(a)],hip=tf(q=='N'?-34:-24,-318),ang=-8+Math.sin(a)*-12+Math.cos(a)*6,ak=[p[0]-10,p[1]-30],kn=ik(hip,ak,128,136);
  set(r['cr'+q],'d',`M${BB}L${f(p[0])} ${f(p[1])}`);set(r['pd'+q],'d',`M${f(p[0]-17)} ${f(p[1])}h34`);set(r['sh'+q],'d',`M${f(kn[0])} ${f(kn[1])}L${f(ak[0])} ${f(ak[1])}`);
  const kt=[lerp(hip[0],kn[0],1.02),lerp(hip[1],kn[1],1.02)];set(r['th'+q],'d',taper(hip,kt,40,15));if(q=='N')set(r.thS,'d',taper([lerp(hip[0],kn[0],.25)-14,lerp(hip[1],kn[1],.25)+18],[kt[0]-4,kt[1]+4],3,9));
  set(r['ft'+q],'transform',`translate(${f(ak[0]+2)} ${f(ak[1]+14)}) rotate(${f(ang)})`);J.push(hip,kn,ak,p);bones+=`M${hip.map(f)}L${kn.map(f)}L${ak.map(f)}L${p.map(f)}L${BB}`}
 /* 鳥類穩頭：身體顛簸，頭盡量留在原處 */
 const P0=tf(28,-392),hp=[88+lean*46,-572+lean*44+Math.sin(cr*2)*.8-((by+by2)/2)*.7-(gulp>=0?14:0)],pit2=lean*6-pit*.8-open*9-(gulp>=0?16*Math.sin(cl(gulp)*3.14):0)+Math.sin(time*1.3);
 const N=[P0,[P0[0]+104,P0[1]-34-lean*6],[hp[0]-72,hp[1]+66],hp];
 let up=[],dn=[],mid=[];for(let k=0;k<=18;k++){const t=k/18,a=bez(N,t),b=bez(N,Math.min(1,t+.01)),c=bez(N,Math.max(0,t-.01)),g=Math.atan2(b[1]-c[1],b[0]-c[0]),bu=gulp>=0?20*Math.exp(-(((t-(1.1-gulp*1.3))/.1)**2)):0,w=17+33*Math.pow(1-t,1.5)+bu;up.push([a[0]+Math.sin(g)*w,a[1]-Math.cos(g)*w]);dn.push([a[0]-Math.sin(g)*w,a[1]+Math.cos(g)*w]);mid.push([a[0]-Math.sin(g)*w*.35,a[1]+Math.cos(g)*w*.35])}
 const pl=a=>a.map(q=>f(q[0])+' '+f(q[1])).join('L');set(r.neck,'d','M'+pl(up)+'L'+pl(dn.slice().reverse())+'Z');set(r.neckS,'d','M'+pl(dn.slice(4))+'L'+pl(mid.slice(4).reverse())+'Z');
 set(r.head,'transform',`translate(${f(hp[0])} ${f(hp[1])}) rotate(${pit2.toFixed(2)})`);set(r.crest,'transform',`rotate(${f(Math.sin(time*9)*3*cl(n)+lean*-8)})`);
 set(r.bill,'transform',`rotate(${f(-open*13)} 34 6)`);set(r.jaw,'transform',`rotate(${f(open*21)} 34 12)`);
 const g=sag+open*26;set(r.pouch,'d',`M36 12L232 31C200 ${f(38+g*.8)} 120 ${f(42+g*1.5)} 62 ${f(36+g*1.2)}C36 ${f(30+g)} 14 ${f(24+g*.5)} 8 20Z`);
 set(r.pouchS,'d',`M232 31C200 ${f(38+g*.8)} 120 ${f(42+g*1.5)} 62 ${f(36+g*1.2)}C36 ${f(30+g)} 14 ${f(24+g*.5)} 8 20C60 ${f(26+g*.8)} 150 ${f(32+g*.7)} 232 31Z`);
 set(r.pl,'d',`M60 ${f(20+g*.45)}C100 ${f(26+g*.6)} 150 ${f(28+g*.5)} 186 ${f(30+g*.2)}`);
 [...r.fishIn.children].forEach((e,k)=>{show(e,k<fishN);if(k<fishN)set(e,'transform',`translate(${74+k%3*36+(k>2?16:0)} ${f(28+g*(k>2?.4:.75))}) rotate(${k*37%50-20}) scale(.55)`)});
 show(r.lid,blink<.13&&!s.gear.includes('shades'));
 const sh=tf(34,-408),el=[lerp(sh[0],GRIP[0],.5)+16,lerp(sh[1],GRIP[1],.5)+14];
 set(r.arm,'d',`M${f(sh[0]-26)} ${f(sh[1]+4)}C${f(sh[0]-6)} ${f(sh[1]-30)} ${f(sh[0]+34)} ${f(sh[1]-14)} ${f(el[0]+18)} ${f(el[1]-10)}C${f(el[0]+20)} ${f(el[1]+20)} ${GRIP[0]+16} ${GRIP[1]-20} ${GRIP[0]+12} ${GRIP[1]+4}L${GRIP[0]-14} ${GRIP[1]+4}C${GRIP[0]-26} ${GRIP[1]-14} ${f(el[0]-30)} ${f(el[1]+20)} ${f(sh[0]-26)} ${f(sh[1]+4)}Z`);
 set(r.armS,'d',`M${GRIP[0]-2} ${GRIP[1]+4}L${GRIP[0]-14} ${GRIP[1]+4}C${GRIP[0]-26} ${GRIP[1]-14} ${f(el[0]-30)} ${f(el[1]+20)} ${f(sh[0]-26)} ${f(sh[1]+4)}C${f(sh[0])} ${f(sh[1]+20)} ${f(el[0]-6)} ${f(el[1])} ${GRIP[0]-2} ${GRIP[1]+4}Z`);
 set(r.hand,'d',`M${GRIP[0]-18} ${GRIP[1]-10}L${GRIP[0]+16} ${GRIP[1]-12}L${GRIP[0]+24} ${GRIP[1]+6}L${GRIP[0]+11} ${GRIP[1]+3}L${GRIP[0]+8} ${GRIP[1]+15}L${GRIP[0]-3} ${GRIP[1]+6}L${GRIP[0]-11} ${GRIP[1]+14}Z`);
 if(s.gear.includes('scarf')){const a=bez(N,.36),b=bez(N,.5);set(r.scN,'d',`M${f(a[0]-24)} ${f(a[1]-6)}Q${f(a[0]+4)} ${f(a[1]+18)} ${f(a[0]+28)} ${f(a[1]+2)}`);set(r.scN2,'d',`M${f(a[0]-24)} ${f(a[1]-3)}Q${f(a[0]+4)} ${f(a[1]+21)} ${f(a[0]+28)} ${f(a[1]+5)}`);
  let u=[],d=[];for(let k=0;k<=10;k++){const t=k/10,x=a[0]-14-t*(150+60*cl(n,0,2)),y=a[1]+(1-cl(n))*t*90+Math.sin(time*9-t*5.5)*20*t-t*14;u.push([x,y-12-4*t]);d.push([x,y+12+4*t])}set(r.scB,'d','M'+pl(u)+'L'+pl(d.reverse())+'Z')}
 if(r.p.classList.contains('wire')){J.push(BB,GRIP,sh);set(r.bn,'d',bones+`M${sh.map(f)}L${el.map(f)}L${GRIP}`);set(r.hd,'d',`M${N[0].map(f)}L${N[1].map(f)}M${N[3].map(f)}L${N[2].map(f)}`);[...r.jts.children].forEach((e,k)=>{set(e,'cx',f(J[k][0]));set(e,'cy',f(J[k][1]))});[...r.hps.children].forEach((e,k)=>set(e,'transform',`translate(${N[k].map(f)})`))}
 mouth=[PX+(hp[0]+130)*PS,Y+(hp[1]+38)*PS];rearY=Y;
}
const parts=(i)=>{const t=S[i].part,ps=SC[i].p,dist=D+cur*SEG;if(!t)return;ps.forEach(p=>{let x,y,r=1,o=1;const h=G-Y0+180;
 if(t=='snow'){x=((p.a*W*1.2-dist*(.5+p.s*.6)+Math.sin(time+p.c*9)*30)%(W+60)+W+60)%(W+60)-30;y=Y0+((p.b*h+time*110*p.s)%h);r=3+p.s*5;o=.95}
 else if(t=='bub'){const life=(p.b+time*.13*p.s)%1;x=((p.a*W-dist*.8)%(W+60)+W+60)%(W+60)-30+Math.sin(time*2+p.c*9)*12;y=G+60-life*(G-Y0+80);r=4+p.s*13*p.c+life*5}
 else if(t=='ice'){x=((p.a*W-dist*(.7+p.s))%(W+40)+W+40)%(W+40)-20;y=Y0+p.b*h+Math.sin(time*.7+p.c*9)*20;r=1.5+p.s*4}
 else{const life=(p.b+time*1.1*p.s)%1;x=PX-150*PS-life*(120+v*.35)*p.s;y=G+20-Math.sin(life*3)*70*p.c;r=(3+life*11*p.c)*cl(v/300);o=(1-life)*.7}
 set(p.e,'transform',`translate(${f(x)} ${f(y)}) scale(${Math.max(.01,r).toFixed(2)})`);if(t=='dust')set(p.e,'opacity',o.toFixed(2))})};
const shadow=document.createElementNS(N8,'ellipse');$('bgs').after(shadow);shadow.setAttribute('fill','#0a1020');

const cn=x=>lang==='en'?(x<1e6?Math.round(x).toLocaleString('en-US')+' km':x<1e9?(x/1e6).toFixed(1)+' million km':(x/1e9).toFixed(1)+' billion km'):x<1e4?Math.round(x).toLocaleString('en-US')+' 公里':x<1e8?(x/1e4).toFixed(x<1e6?1:0)+' 萬公里':(x/1e8).toFixed(1)+' 億公里';
let hud=-1;
function draw(){
 const slant=130;let nx=(cur+1)%8,b=null;
 if(warp){nx=warp.to;b=lerp(W+slant,-slant,warp.p)}else{const q=D-(SEG-W-2*slant);if(q>0)b=W+slant-q}
 const act=b===null?[cur]:[cur,nx];
 SC.forEach((s,i)=>{const on=act.includes(i);show(s.b,on);show(s.f,on);if(on){const o=(D+cur*SEG);s.l.forEach(([e,k])=>set(e,'transform',`translate(${f(-((o*k)%T))} 0)`));parts(i)
  for(const e of[s.b,s.f])b===null?e.removeAttribute('clip-path'):set(e,'clip-path',i===cur?'url(#cA)':'url(#cB)')}});
 const y1=Y0-20,y2=Y0+H+20;
 if(b!==null){const t=f(b+slant),u=f(b-slant);set($('cAp'),'d',`M-50 ${y1}H${t}L${u} ${y2}H-50Z`);set($('cBp'),'d',`M${t} ${y1}H${W+400}V${y2}H${u}Z`);set($('edge'),'d',`M${t} ${y1}L${u} ${y2}`)}show($('edge'),b!==null);
 PEL.forEach((r,j)=>{const on=j<act.length;show(r.g,on);if(!on)return;dress(r,act[j]);pose(r,act[j]);b===null?r.g.removeAttribute('clip-path'):set(r.g,'clip-path',j?'url(#cB)':'url(#cA)')});
 const lift=cl((G+24-rearY)/110);set(shadow,'cx',f(PX+5*PS));set(shadow,'cy',G+26);set(shadow,'rx',f((250-lift*90)*PS));set(shadow,'ry',f(13-lift*5));set(shadow,'opacity',S[act[act.length-1]].wire||S[cur].wire?0:.28-lift*.14);
 const vis=b!==null&&b<W*.4?nx:cur,s=S[vis];
 if(hud!==vis){hud=vis;$('place').textContent=X.name[vis];$('cap').textContent=X.cap[vis];document.body.style.setProperty('--ink',s.ink);const dk=s.ink=='#fff';document.body.style.setProperty('--chip',dk?'#fff':s.ink);document.body.style.setProperty('--chipink',dk?'#16183a':'#fff');[...$('route').children].forEach((e,i)=>i===vis?e.setAttribute('aria-current','true'):e.removeAttribute('aria-current'))}
 const p=vis===cur?cl(D/SEG):0,a=S[vis].km,z=S[vis+1]?.km;
 $('dl').textContent=a===null?X.dx:X.dl;$('km').textContent=a===null?'x = '+Math.round(D):z===null?cn(a):cn(a<1?z*p*p:a*Math.pow(z/a,p*p*p));
 $('fc').textContent=eaten?X.f1(eaten):X.f0;
 [...$('route').children].forEach((e,i)=>e.querySelector('b').style.transform=`scaleX(${i<vis?1:i===vis?p.toFixed(3):0})`);
}
const fg=$('fishes');fg.innerHTML=`<g id="fly">${fishS('#8fe0e8','#3f9fb4')}</g>`;show($('fly'),false);
function step(dt){
 time+=dt;const slow=S[cur].slow?.85:1;v+=((playing?(fast?880:340)*slow:0)-v)*Math.min(1,dt*2.6);lean+=((fast&&playing?1:0)-lean)*Math.min(1,dt*4);
 const d=v*dt;D+=d;ph+=d/(102*PS);
 if(warp){warp.p+=dt/1.1;if(warp.p>=1){cur=warp.to;D=300;warp=null}}else if(D>=SEG){D-=SEG;cur=(cur+1)%8}
 openT-=dt;open+=((openT>0?1:0)-open)*Math.min(1,dt*16);
 sagV+=((22+fishN*9-sag)*90-sagV*7)*dt+Math.cos(ph/RATIO*2)*v*.02*dt*30;sag=cl(sag+sagV*dt,8,110);
 blink-=dt;if(blink<0)blink=2+Math.random()*3;
 if(gulp>=0){gulp+=dt*.9;if(gulp>1)gulp=-1}
 if(!fish&&playing){nextFish-=dt;if(nextFish<0){fish={t:0,x:W+80,y:lerp(Y0+H*.45,G-60,Math.random()),h:Math.random()*160+90};show($('fly'),true)}}
 if(fish){const F=fish;if(!F.miss){F.t+=dt/(fast?1.3:1.9);const t=F.t,x=lerp(F.x,mouth[0],t),y=lerp(F.y,mouth[1],t)-F.h*4*t*(1-t),dx=mouth[0]-F.x,dy=mouth[1]-F.y-F.h*4*(1-2*t);
   if(time-lastTap>12&&t>.8&&openT<=0)openT=.6;
   set($('fly'),'transform',`translate(${f(x)} ${f(y)}) rotate(${f(Math.atan2(dy,dx)*57.3)}) scale(${lerp(1,.75,t).toFixed(2)})`);
   if(t>=1){if(open>.45){eaten++;fishN++;sagV+=260;fish=null;show($('fly'),false);nextFish=2.5+Math.random()*2;openT=0;if(fishN>=5){gulp=0;setTimeout(()=>fishN=0,350)}}else{F.miss=1;F.vx=-v*.6-60;F.vy=-260;F.px=x;F.py=y;F.r=0}}}
  else{F.vy+=1100*dt;F.px+=F.vx*dt;F.py+=F.vy*dt;F.r+=500*dt;set($('fly'),'transform',`translate(${f(F.px)} ${f(F.py)}) rotate(${f(F.r)}) scale(.75)`);if(F.py>Y0+H+80){fish=null;show($('fly'),false);nextFish=2}}}
}
let last=0;const loop=t=>{const dt=Math.min(.05,(t-last)/1000||0);last=t;if(playing||v>1||warp||openT>-.5){step(dt);draw()}requestAnimationFrame(loop)};

/* ---------- 操作 ---------- */
$('route').innerHTML=S.map((s,i)=>`<button type="button" id="r${i}" ><i><b></b></i><span></span></button>`).join('');
$('route').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const i=+b.id.slice(1);if(e.detail)b.blur();if(i!==cur&&!warp)warp={to:i,p:0}});
const run=x=>{fast=x;$('go').classList.toggle('on',x);if(x&&!playing)tog()};
$('go').addEventListener('pointerdown',e=>{try{$('go').setPointerCapture(e.pointerId)}catch{}run(true)});for(const k of['pointerup','pointercancel','lostpointercapture'])$('go').addEventListener(k,()=>run(false));$('go').addEventListener('contextmenu',e=>e.preventDefault());
const snap=()=>{openT=.5;lastTap=time};$('beak').addEventListener('click',snap);$('stage').addEventListener('pointerdown',snap);
let ac;const ring=()=>{try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();ac.resume();[0,.16].forEach(o=>[2093,3322,5274].forEach((q,k)=>{const a=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+o;a.frequency.value=q;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.12/(k+1),t+.004);g.gain.exponentialRampToValueAtTime(.0001,t+.9/(k*.6+1));a.connect(g).connect(ac.destination);a.start(t);a.stop(t+1)}))}catch{}};$('bell').addEventListener('click',ring);
const bone=()=>{xray=!xray;set($('bone'),'aria-pressed',xray);draw()};$('bone').addEventListener('click',bone);
function tog(){playing=!playing;$('play').textContent=playing?X.pause:X.play}$('play').addEventListener('click',tog);
const frame=()=>{const c=$('stage').cloneNode(true);c.querySelectorAll('[style*="display: none"],[style*="display:none"]').forEach(e=>e.remove());const o=new XMLSerializer().serializeToString(c);[...c.querySelectorAll('linearGradient')].forEach(e=>{if(!o.includes(`url(#${e.id})`))e.remove()});c.removeAttribute('id');return new XMLSerializer().serializeToString(c)};
$('copy').addEventListener('click',async()=>{let ok=1;try{await navigator.clipboard.writeText(frame())}catch{ok=0}$('copy').textContent=ok?X.ok:X.no;setTimeout(()=>$('copy').textContent=X.copy,1600)});
addEventListener('keydown',e=>{if(e.metaKey||e.ctrlKey||$('about').open)return;if(e.key=='ArrowRight'){e.preventDefault();run(true)}else if(e.key==' '&&e.target.tagName!='BUTTON'){e.preventDefault();snap()}else if(!e.repeat&&e.key=='b')ring();else if(!e.repeat&&e.key=='x')bone();else if(!e.repeat&&e.key=='p')tog()});addEventListener('keyup',e=>{if(e.key=='ArrowRight')run(false)});addEventListener('blur',()=>run(false));

/* ---------- 語言與說明 ---------- */
const words=()=>{X=TX[lang];document.documentElement.lang=lang==='en'?'en':'zh-Hant';document.title=X.doc;set($('stage'),'aria-label',X.svg);set($('route'),'aria-label',X.route);
 $('title').textContent=X.title;$('back').href=`/ai-lab/?lang=${lang}#pelican-ride-entry`;$('about-btn').textContent=X.about;for(const k of['go','beak','bell','bone','copy'])$(k).textContent=X[k];$('play').textContent=playing?X.pause:X.play;
 [...$('route').children].forEach((e,i)=>{e.querySelector('span').textContent=X.short[i];set(e,'aria-label',`${X.to} ${X.name[i]}`)});
 $('ab-t').textContent=X.at;$('ab-x').textContent=X.close;$('ab-b').replaceChildren(...X.ab.flatMap(([a,b])=>{const h=document.createElement('h3'),p=document.createElement('p');h.textContent=a;p.textContent=b;return[h,p]}));
 document.querySelectorAll('[data-lang]').forEach(b=>set(b,'aria-pressed',b.dataset.lang===lang));hud=-1;draw()};
document.querySelectorAll('[data-lang]').forEach(b=>b.addEventListener('click',()=>{lang=b.dataset.lang;const u=new URL(location.href);u.searchParams.set('lang',lang);history.replaceState(null,'',u);words()}));
let was=false;$('about-btn').addEventListener('click',()=>{was=playing;if(playing)tog();$('about').showModal()});$('ab-x').addEventListener('click',()=>$('about').close());$('about').addEventListener('close',()=>{if(was&&!playing)tog()});
v=playing?340:0;size();words();addEventListener('resize',size);requestAnimationFrame(loop);
