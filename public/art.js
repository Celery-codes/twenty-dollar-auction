// Drawings. Every scene is 400x300. Each category: {n,verb,kind,bg,base,items}. Item: [name, note, worth, layer, svg]. Layer <0 sits behind the base.
const R=(x,y,w,h,f,r=0,x2='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${x2}/>`,
C=(x,y,r,f,x2='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${x2}/>`,
E=(x,y,a,b,f,x2='')=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" ${x2}/>`,
P=(d,f,x2='')=>`<path d="${d}" fill="${f}" ${x2}/>`,
L=(d,s,w=3,x2='')=>`<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${x2}/>`,
T=(t,x,y,s,f,x2='')=>`<text x="${x}" y="${y}" font-size="${s}" fill="${f}" text-anchor="middle" font-family="Bagel Fat One,Arial Rounded MT Bold,sans-serif" ${x2}>${t}</text>`,
G=(t,s)=>`<g transform="${t}">${s}</g>`,
rep=(a,f)=>a.map(f).join(''),
eye=(x,y,r=5)=>C(x,y,r,'#fff')+C(x+r*.2,y,r*.5,'#1b1030');
// A person, feet at (x,y)
const man=(x,y,o={})=>G(`translate(${x} ${y}) scale(${o.s||1})`,(o.back||'')+R(-12,-30,10,28,o.pants||'#35406b',3)+R(2,-30,10,28,o.pants||'#35406b',3)+R(-15,-5,13,6,o.shoe||'#2a1a1a',3)+R(2,-5,13,6,o.shoe||'#2a1a1a',3)
 +R(-24,-62,10,32,o.skin||'#e6a97c',5)+R(14,-62,10,32,o.skin||'#e6a97c',5)+R(-16,-65,32,38,o.shirt||'#8fa3ad',9)+R(5,-65,11,38,'#0002',7)
 +C(0,-79,15,o.skin||'#e6a97c')+(o.hair?P('M-16 -80 Q-16 -97 0 -97 Q16 -97 16 -80 Q8 -89 -2 -88 Q-12 -88 -16 -80Z',o.hair):'')+C(-5,-79,2,'#1b1030')+C(6,-79,2,'#1b1030')+(o.sad?L('M-4 -70 Q1 -74 6 -70','#1b1030',1.6):L('M-4 -72 Q1 -68 6 -72','#1b1030',1.6))+(o.x||''));
const cloud=(x,y,s=1,f='#fff')=>G(`translate(${x} ${y}) scale(${s})`,C(0,0,14,f)+C(16,-7,17,f)+C(35,0,13,f)+R(-2,-2,40,15,f,7));
const stars=rep([[20,30],[60,80],[95,22],[140,60],[250,30],[300,70],[345,25],[380,90],[30,150],[370,170],[60,230],[340,250],[110,190],[280,200],[20,275],[390,280]],([x,y],i)=>C(x,y,i%3?1.5:2.6,'#fff'));
const city=(f,g)=>rep([[0,120,50],[45,90,44],[92,140,40],[135,105,50],[190,130,38],[232,80,46],[282,118,44],[330,95,70]],([x,y,w],i)=>R(x,y,w,200,i%2?f:g)+rep([0,1,2,3],k=>R(x+8,y+12+k*20,7,9,'#fff5')+R(x+24,y+12+k*20,7,9,'#fff5')));
const flame=(x,y,s=1,r=0)=>G(`translate(${x} ${y}) rotate(${r}) scale(${s})`,P('M-14 0 Q-20 26 0 58 Q20 26 14 0Z','#ff6a1f')+P('M-8 0 Q-11 18 0 38 Q11 18 8 0Z','#ffd83b'));
const win=(x,y,w=16,h=18)=>R(x,y,w,h,'#fff')+R(x+2,y+2,w-4,h-4,'#7fd0f2')+R(x+w/2-1,y,2,h,'#fff');

const CATS=[
{n:'Dream house',verb:'Build the dreamiest house',kind:'Thing',
 bg:R(0,0,400,300,'#a5def7')+C(345,50,26,'#ffe169')+cloud(60,50)+P('M0 205 Q90 150 200 200 T400 185V300H0Z','#8fce7a')+R(0,238,400,62,'#63b255'),
 base:P('M138 164L200 116L262 164Z','#a0522f')+P('M200 116L262 164H200Z','#7e3d22')+R(150,163,100,76,'#f3d9ad')+R(215,163,35,76,'#dfc08c')+R(188,196,24,43,'#8a5a37',2)+C(207,219,2,'#ffe169')+win(160,178)+win(224,178),
 items:[
 ['Infinity pool','Goes right up to the edge',8,2,E(74,268,64,20,'#e8f4f8')+E(74,266,56,15,'#22b3e6')+L('M40 264q8-5 16 0t16 0M70 272q8-5 16 0t16 0','#b8ecff',2)],
 ['Castle tower','Four floors, one is just for hats',8,-1,R(252,78,48,162,'#c6bdd6')+R(282,78,18,162,'#a89dbd')+P('M244 80L276 26L308 80Z','#7a3fc4')+P('M276 26L308 80H276Z','#5b2a99')+win(262,98)+win(262,132)+win(262,166)+L('M276 26V10','#5a4a33',2)+P('M276 10L294 15L276 21Z','#e0253f')],
 ['West wing','Doubles the square footage',6,-1,R(84,178,70,62,'#eccb96')+P('M76 180L119 146L162 180Z','#8d4628')+win(94,192)+win(122,192)],
 ['Solar roof','Free power forever',5,1,rep([0,1,2],i=>P(`M${166+i*12} ${158-i*9}l10 -8l10 0l-10 8Z`,'#1f3f8f')+P(`M${184+i*12} ${158-i*9}l10 -8l10 0l-10 8Z`,'#2c58bf'))+rep([0,1],i=>P(`M${208+i*16} ${158}l8 -8l10 0l-6 8Z`,'#1f3f8f'))],
 ['Guard dragon','House-trained, mostly',9,3,G('translate(200 104)',P('M-8 -14Q-46 -46 -58 -8Q-40 -16 -30 -2Q-22 -12 -8 2Z','#218a4d')+P('M8 -14Q46 -46 58 -8Q40 -16 30 -2Q22 -12 8 2Z','#1b7340')+E(0,0,20,15,'#2fb566')+E(2,4,11,9,'#c7ee9a')+C(14,-20,12,'#2fb566')+P('M8 -30l-3 -11l9 8ZM18 -31l4 -10l4 12Z','#ffe169')+eye(18,-22,4)+L('M-18 6Q-34 16 -24 26','#2fb566',6))+flame(238,84,.45,-80)],
 ['Private helicopter','Skip the school run',7,4,E(330,98,32,17,'#e0253f')+P('M334 84A30 16 0 0 1 361 99H334Z','#bfeaff')+R(262,93,42,7,'#b81a31',3)+C(264,92,9,'#2a1145')+L('M330 81V70M284 69H376','#2a1145',4)+L('M312 122H352M320 114V121M342 114V121','#2a1145',3)],
 ['Waterslide','Bedroom to pool in 4 seconds',6,3,L('M152 176Q100 170 112 204Q122 234 88 232Q66 232 72 260','#ff8a1f',13)+L('M152 175Q104 170 115 203Q124 228 90 228Q62 230 72 258','#7fe0ff',5)],
 ['Supercar garage','Car included',7,2,R(304,188,88,54,'#e7e0ee')+P('M298 190L348 166L398 190Z','#4b1f7a')+R(314,200,68,42,'#33264a')+P('M320 236q2-12 14-12l8-8h16l8 8q10 0 10 12Z','#ffc928')+C(332,237,6,'#111')+C(364,237,6,'#111')],
 ['Haunted basement','Comes with three roommates',2,2,R(146,244,108,52,'#2b1b3d',4)+rep([170,200,230],(x,i)=>P(`M${x-10} 284v-14a10 10 0 0 1 20 0v14l-5-5l-5 5l-5-5Z`,i%2?'#d8ccf5':'#f4f0ff')+C(x-3,270,1.8,'#2b1b3d')+C(x+4,270,1.8,'#2b1b3d'))],
 ['Gnome army','They face the door at night',1,3,rep([272,294,316,338,360,382],(x,i)=>R(x-6,278,12,13,['#2f6bff','#e0253f','#17a35b'][i%3],4)+C(x,273,6,'#f3c49a')+P(`M${x-5} 274q5 12 10 0Z`,'#fff')+P(`M${x-7} 270L${x} 252L${x+7} 270Z`,'#e0253f'))]]},
{n:'Race car',verb:'Build the fastest ride',kind:'Thing',
 bg:R(0,0,400,300,'#ffb38a')+city('#e88a6c','#f29c7b')+R(0,222,400,78,'#4c4658')+rep([0,1,2,3,4],i=>R(10+i*84,262,48,6,'#ffe9a8')),
 base:P('M70 214V184Q72 172 92 170L128 168L160 134H238L274 168L322 176Q336 180 336 196V214Z','#a9a08c')+P('M70 214V198H336V214Z','#8b826e')+P('M142 166L166 142H194V166ZM202 142H233L257 166H202Z','#cfeaf5')+C(95,178,6,'#8a4a22')+E(300,186,11,7,'#8a4a22')+R(326,184,10,9,'#fff2b0',2)+C(122,216,25,'#221d2b')+C(122,216,11,'#9b95a5')+C(284,216,25,'#221d2b')+C(284,216,11,'#9b95a5'),
 items:[
 ['Rocket booster','Not street legal',9,-1,R(34,176,58,26,'#c9ced8',8)+R(34,190,58,12,'#9aa1b0',6)+P('M40 172L28 166V212L40 206Z','#596074')+flame(28,189,1,90)],
 ['Monster tires','Drives over the other cars',7,3,rep([122,284],x=>C(x,212,42,'#1b1722')+rep([0,45,90,135],a=>G(`translate(${x} 212) rotate(${a})`,R(-45,-6,90,12,'#1b1722',3)))+C(x,212,20,'#e0253f')+C(x,212,9,'#ffd83b'))],
 ['Giant spoiler','Bigger than the trunk',5,1,R(84,136,7,36,'#2a1145')+R(112,136,7,34,'#2a1145')+P('M58 120H132L138 138H64Z','#e0253f')+R(52,112,9,32,'#98122a',3)],
 ['Flame paint job','Adds 40 horsepower, emotionally',5,1,P('M334 184Q300 176 262 178Q280 184 284 188Q240 180 206 184Q226 189 232 194Q190 190 164 198Q230 202 250 198Q300 204 336 200Z','#ff5a1f')+P('M334 188Q306 184 288 186Q300 190 302 193Q276 190 256 193Q300 199 336 196Z','#ffd83b')],
 ['V12 engine','Sticks out through the hood',8,2,R(262,140,48,32,'#8a93a6',4)+R(262,156,48,16,'#68718a',3)+rep([0,1,2,3],i=>R(265+i*11,122,8,20,'#dfe4ec',3))+R(268,110,36,12,'#e0253f',4)+rep([0,1,2],i=>L(`M310 ${146+i*8}q12 0 14 10`,'#dfe4ec',5))],
 ['Spiked ram','For polite merging',6,2,R(330,176,16,36,'#4b5266',4)+rep([0,1,2],i=>P(`M345 ${178+i*12}L376 ${183+i*12}L345 ${188+i*12}Z`,'#dfe4ec'))],
 ['Jet wings','Technically a plane now',8,4,P('M150 196L232 190L176 250L120 256Z','#2f6bff')+P('M150 196L232 190L216 208L144 214Z','#6b97ff')+P('M120 256L176 250L170 257Z','#173f9f')],
 ['Neon underglow','Visible from space',4,-2,E(204,238,166,18,'#1dffc6','opacity=".45"')+E(204,236,130,10,'#b4fff0','opacity=".8"')],
 ['Hot tub roof','Slows you down, worth it',3,1,R(162,104,74,30,'#8a5a37',6)+E(199,106,37,9,'#5fd3ff')+rep([180,196,214],(x,i)=>C(x,102-i%2*4,5,'#fff'))+C(216,92,9,'#e6a97c')+R(208,88,17,5,'#1b1030',2)],
 ['Fuzzy dice','Five dollar value',1,2,L('M214 142V150M226 142V153','#2a1145',1.5)+G('rotate(8 214 157)',R(207,150,14,14,'#ff6fb5',3)+C(211,154,1.6,'#fff')+C(217,160,1.6,'#fff'))+G('rotate(-9 228 160)',R(221,153,14,14,'#ff6fb5',3)+C(228,160,1.8,'#fff'))]]},
{n:'Spaceship',verb:'Build a ship that survives deep space',kind:'Thing',
 bg:R(0,0,400,300,'#1f1550')+stars+C(330,232,46,'#e8743b')+P('M288 214Q330 224 374 218M285 240Q330 250 375 242','none','stroke="#c4562a" stroke-width="7"')+E(330,232,70,10,'none','stroke="#ffd98a" stroke-width="5" transform="rotate(-14 330 232)"'),
 base:P('M170 226V122Q172 72 200 46Q228 72 230 122V226Z','#d9dde6')+P('M200 46Q228 72 230 122V226H208V80Z','#b1b7c6')+P('M170 190L144 232H170ZM230 190L256 232H230Z','#8a90a5')+R(178,226,44,10,'#5e647a',3)+C(200,118,17,'#5e647a')+C(200,118,12,'#9fe3ff')+R(176,170,16,22,'#c4a26b')+L('M176 170l16 22M192 170l-16 22','#8a6d3c',2),
 items:[
 ['Warp engines','Three galaxies per gallon',9,-1,R(126,200,26,42,'#6a3fd0',9)+R(248,200,26,42,'#6a3fd0',9)+rep([139,200,261],x=>G(`translate(${x} 240)`,P('M-13 0Q-18 26 0 54Q18 26 13 0Z','#3fb6ff')+P('M-7 0Q-10 16 0 32Q10 16 7 0Z','#e4fbff')))],
 ['Laser cannons','Pew pew',7,1,rep([1,-1],s=>G(`translate(200 0) scale(${s} 1)`,R(28,138,34,10,'#4b5266',3)+R(54,110,12,42,'#7c859c',4)+R(57,86,6,26,'#4b5266')+L('M60 82V14','#ff3b5c',4)))],
 ['Force field','Nothing gets in, including snacks',8,5,E(200,148,118,138,'#6ff0ff22','stroke="#8ff5ff" stroke-width="4"')+L('M112 92Q130 50 166 32','#fff',5)],
 ['Robot co-pilot','Remembers where you parked',6,2,R(188,108,24,20,'#ffc928',5)+eye(195,116,3.5)+eye(205,116,3.5)+L('M200 108V100','#ffc928',2)+C(200,99,3,'#e0253f')+R(194,123,12,2,'#2a1145')],
 ['Solar sails','Enormous and shiny',6,-2,P('M172 150L40 96V176L172 186Z','#ffb52e')+P('M228 150L360 96V176L228 186Z','#f09a12')+L('M128 132V183M84 114V180M172 168L40 136M272 132V183M316 114V180M228 168L360 136','#a8620a',2)],
 ['Grabby claw','Wins every space arcade',4,3,L('M228 160Q280 150 292 184','#9aa1b0',9)+C(292,186,9,'#ffc928')+L('M288 192Q274 206 284 220M297 192Q312 204 302 220','#9aa1b0',6)],
 ['Space garden','Oxygen plus tomatoes',6,3,P('M148 128Q148 94 176 94V128Z','#b9ffe355','stroke="#c9ffe9" stroke-width="3"')+R(146,126,32,10,'#8a5a37',3)+L('M156 126V110M166 126V104','#3cc46a',3)+C(156,109,5,'#3cc46a')+C(166,103,6,'#3cc46a')+C(163,114,3.5,'#e0253f')+C(154,116,3,'#e0253f')],
 ['Escape pod','Seats one. Discuss later',5,2,R(226,64,26,12,'#5e647a')+E(268,70,26,18,'#ff7a3c')+P('M268 88A26 18 0 0 0 294 70H268Z','#d9541c')+C(274,66,8,'#cdf3ff')],
 ['Alien stowaway','Eats the wiring',1,4,G('translate(252 206)',E(0,0,11,15,'#7ee04f')+E(0,-20,17,13,'#7ee04f')+eye(-6,-21,5)+eye(7,-21,5)+L('M-4 -12q4 4 9 0','#1b5a1f',2)+L('M-8 -32l-5 -11M8 -32l5 -11','#7ee04f',3)+C(-13,-44,3.5,'#ff6fb5')+C(13,-44,3.5,'#ff6fb5'))],
 ['Check engine light','It is on',0,3,C(200,206,13,'#3a2f10')+R(192,201,16,10,'#ffb300',2)+R(196,197,8,4,'#ffb300')+R(188,204,4,5,'#ffb300')+L('M178 196l-7 -5M222 196l7 -5M178 216l-7 5M222 216l7 5','#ffd83b',3)]]},
{n:'Gaming setup',verb:'Build the ultimate battle station',kind:'Thing',
 bg:R(0,0,400,300,'#6d5bb8')+R(0,232,400,68,'#4a3b86')+R(0,228,400,6,'#3a2d6e')+R(20,24,58,70,'#8877cf',4)+R(25,29,48,60,'#1c2a55',2)+C(58,48,8,'#ffe9a8'),
 base:R(96,182,214,12,'#b07a46',3)+R(96,189,214,5,'#8d5d32')+R(106,194,10,66,'#8d5d32')+R(290,194,10,66,'#8d5d32')+R(172,148,58,34,'#8a8f99',3)+R(176,152,50,26,'#3d5c49')+T('LAG',201,170,14,'#9dffb0')+R(166,180,70,4,'#6d727d',2),
 items:[
 ['Triple OLED wall','540 Hz on every screen',9,1,rep([[104,0],[168,1],[232,2]],([x,i])=>R(x,112,62,58,'#16121f',4)+R(x+3,115,56,50,['#2a6df0','#ff4f8b','#14b88a'][i])+P(`M${x+3} 165l18-22l12 12l10-16l16 26Z`,['#123a91','#9c1d4b','#0a6a50'][i])+C(x+44,126,6,'#ffe169')+R(x+26,170,10,12,'#16121f'))],
 ['RGB monster PC','Heats the whole house',9,2,R(312,146,54,88,'#16121f',5)+R(318,152,42,76,'#2b2440',3)+rep([[0,'#ff4f8b'],[1,'#3fd0ff'],[2,'#8dff4f']],([i,c])=>C(339,167+i*23,10,'none',`stroke="${c}" stroke-width="4"`)+L(`M333 ${167+i*23}h12M339 ${161+i*23}v12`,c,2))],
 ['Racing chair','Lumbar support of champions',6,5,R(172,196,58,64,'#e0253f',12)+R(184,196,34,64,'#1c1726',8)+R(180,182,42,18,'#e0253f',8)+R(164,246,74,14,'#1c1726',7)+R(196,260,10,18,'#555')+L('M176 284L201 276L226 284','#555',6)+C(176,286,4,'#111')+C(226,286,4,'#111')],
 ['Neon sign','Says what everyone is thinking',4,-1,R(150,30,120,46,'#2b1f5c',10)+R(154,34,112,38,'none',8,'stroke="#ff6fd0" stroke-width="3"')+T('GG EZ',210,63,26,'#6ffcff')],
 ['Snack fridge','Within arm’s reach',6,3,R(34,192,52,76,'#dfe7ee',6)+R(39,198,42,56,'#9fe3ff',3)+rep([0,1,2],i=>R(39,214+i*16,42,2,'#fff')+rep([0,1,2,3],k=>R(42+k*10,204+i*16,6,10,['#e0253f','#17a35b','#ffc928','#8b3fe0'][(i+k)%4],1)))],
 ['Glowing keyboard','Loud enough to annoy upstairs',5,4,R(150,176,76,10,'#16121f',3)+rep([...Array(9).keys()],i=>R(153+i*8,178,6,5,`hsl(${i*40} 95% 62%)`,1))+E(242,181,7,5,'#16121f')+C(242,179,2,'#6ffcff')],
 ['Streamer mic','Three viewers and counting',5,4,L('M108 182V150L134 138','#222',4)+R(132,126,15,26,'#444',7)+R(132,126,15,11,'#bbb',6)+R(134,104,0,0,'#000')],
 ['Shark tank','Actual shark',8,-1,R(292,40,96,64,'#1f8fd0',5)+R(292,40,96,8,'#8fe0ff',3)+P('M306 76Q330 56 362 74L378 64V90L362 80Q330 96 306 76Z','#8b9bb0')+P('M330 66L340 52L346 67Z','#8b9bb0')+C(318,74,2,'#111')+L('M312 81l6 -2l4 3','#fff',2)+R(292,40,96,64,'none',5,'stroke="#16121f" stroke-width="5"')],
 ['Cat on the desk','Will press Alt F4',2,5,E(270,170,20,13,'#f29a3f')+C(253,160,11,'#f29a3f')+P('M244 155l1-12l8 6ZM255 150l8-8l1 13Z','#f29a3f')+C(249,160,1.7,'#111')+C(256,160,1.7,'#111')+L('M289 172Q306 164 300 148','#f29a3f',6)+L('M268 158v8M275 159v8','#c96f1d',3)],
 ['Empty can tower','Structurally important',0,4,rep([[108,0],[120,0],[132,0],[114,1],[126,1],[120,2]],([x,l])=>R(x-5,166-l*17,11,17,l%2?'#8dff4f':'#3fd0ff',2)+R(x-5,166-l*17,11,3,'#ddd'))]]},
{n:'Superhero',verb:'Build the strongest hero',kind:'Character',
 bg:R(0,0,400,300,'#5a8dee')+C(70,62,34,'#ffeaa0')+city('#3f6bc4','#4a7ad6')+R(0,264,400,36,'#2b3f7d')+R(0,258,400,8,'#8194c9'),
 base:man(200,264,{s:2,shirt:'#b9c7e8',pants:'#b9c7e8',hair:'#5b3217',shoe:'#e39ab8',x:rep([[-8,-55],[2,-46],[-7,-37],[8,-57]],([x,y])=>C(x,y,2,'#fff'))}),
 items:[
 ['Dramatic cape','Flaps even indoors',5,-1,P('M172 136Q120 190 104 256Q150 240 200 254Q250 240 300 250Q276 184 228 136Z','#e0253f')+P('M228 136Q276 184 300 250Q262 240 232 248Z','#98122a')],
 ['Secret identity mask','Fools absolutely everyone',4,3,P('M170 98Q200 90 230 98L226 116Q212 120 202 110Q192 120 174 116Z','#1b1030')+E(190,106,5,4,'#fff')+E(212,106,5,4,'#fff')],
 ['Laser eyes','Also makes toast',8,4,P('M190 103L26 128L24 142L190 109Z','#ff3b3b')+P('M212 103L26 146L24 156L212 109Z','#ff3b3b')+L('M190 106L26 135M212 106L26 151','#fff',2.5)],
 ['Jetpack','Landing sold separately',7,-1,R(158,140,24,54,'#9aa1b0',9)+R(218,140,24,54,'#9aa1b0',9)+flame(166,192,.9,12)+flame(234,192,.9,-12)],
 ['Robot fist','Punches through plot holes',7,3,R(229,178,38,22,'#8a93a6',5)+R(224,196,50,42,'#ffc928',9)+R(224,218,50,20,'#e09c00',8)+rep([0,1,2],i=>L(`M${237+i*12} 222V238`,'#8a5d00',3))+C(249,189,5,'#3fd0ff')],
 ['Muscle suit','Abs included',6,1,P('M160 136Q200 124 240 136L236 196Q200 212 164 196Z','#2f6bff')+P('M214 130L240 136L236 196L214 204Z','#1f4fcc')+P('M200 142L222 152L200 184L178 152Z','#ffc928')+T('$',200,172,24,'#e0253f')+C(158,146,13,'#2f6bff')+C(242,146,13,'#1f4fcc')],
 ['Energy shield','Blocks missiles and small talk',6,4,E(138,182,26,46,'#6ff0ff88','stroke="#e4fdff" stroke-width="4"')+L('M128 158q-6 20 0 40','#fff',4)],
 ['Lightning powers','Charges phones',9,-3,rep([[90,10,1],[290,0,1.1],[330,80,.9],[56,110,.8]],([x,y,s])=>G(`translate(${x} ${y}) scale(${s})`,P('M22 0L0 46H16L4 92L44 34H26L40 0Z','#ffe53b','stroke="#fff" stroke-width="3"')))],
 ['Sidekick dog','The actual brains',6,3,E(316,240,30,16,'#c98a4b')+R(296,246,8,18,'#a86d33')+R(330,246,8,18,'#a86d33')+C(344,220,15,'#c98a4b')+P('M334 210l-3-15l12 7Z','#8d5526')+R(333,214,24,8,'#1b1030',3)+C(340,218,2,'#fff')+C(350,218,2,'#fff')+C(358,225,3.5,'#111')+P('M304 228Q276 226 264 246L300 244Z','#e0253f')],
 ['Foam clogs','Very breathable',0,3,rep([168,203],x=>P(`M${x} 266v-10q4-12 18-10q14 2 14 20Z`,'#8dff4f')+rep([0,1,2],i=>C(x+12+i*6,255+i%2*4,1.8,'#2f8f1c')))],
 ['Fanny pack','Holds 2 snacks',1,3,R(166,196,68,5,'#ff6fb5')+R(182,194,36,20,'#ff6fb5',7)+L('M187 201H213','#fff',2)]]},
{n:'Monster',verb:'Build the scariest monster',kind:'Character',
 bg:R(0,0,400,300,'#2f2a63')+C(320,56,30,'#f6efc0')+C(310,50,5,'#ddd39a')+rep([[20,1],[80,.8],[330,1.05],[380,.8]],([x,s])=>G(`translate(${x} 250) scale(${s})`,P('M0 -170L40 -60H-40ZM0 -120L50 0H-50Z','#221d4c')))+R(0,246,400,54,'#3e5a46'),
 base:P('M136 258Q126 150 200 142Q274 150 264 258Q248 268 232 258Q216 268 200 258Q184 268 168 258Q152 268 136 258Z','#7ccf4a')+P('M222 148Q274 160 264 258Q248 268 232 258Q244 200 222 148Z','#5aa832')+C(200,186,20,'#fff')+C(203,187,9,'#1b1030')+C(206,183,3,'#fff')+L('M182 226Q200 236 218 226','#2d5c16',4),
 items:[
 ['Demon horns','Scratches ceilings',5,-1,P('M162 168Q128 140 134 100Q150 132 184 148Z','#f3e3bd')+P('M238 168Q272 140 266 100Q250 132 216 148Z','#d8c48f')],
 ['Bat wings','Twelve-foot wingspan',8,-2,P('M150 190Q90 110 20 130Q42 150 36 180Q60 168 76 196Q98 184 114 214Q130 202 150 220Z','#8b3fe0')+P('M250 190Q310 110 380 130Q358 150 364 180Q340 168 324 196Q302 184 286 214Q270 202 250 220Z','#6e2bb8')],
 ['Kraken tentacles','Eight extra high fives',7,-1,rep([[150,-1,0],[150,-1,26],[250,1,0],[250,1,26]],([x,s,y])=>L(`M${x} ${220+y/2}q${s*40} ${20-y} ${s*62} ${-16+y}t${s*34} ${14}`,'#ff6fa8',15)+L(`M${x+s*30} ${228+y*.2}h1M${x+s*50} ${216+y*.6}h1`,'#ffd0e2',6))],
 ['Huge fangs','Dentist hates these',5,3,P('M172 218H228Q226 246 200 246Q174 246 172 218Z','#4a0f24')+P('M178 218L185 240L192 218ZM208 218L215 240L222 218Z','#fff')+P('M195 246l5-9l5 9Z','#fff')],
 ['Extra eyes','Sees around corners',4,2,rep([[164,178,9],[238,174,10],[178,156,7],[222,154,7],[246,202,6]],([x,y,r])=>C(x,y,r,'#fff')+C(x+1,y,r*.5,'#c4142f'))],
 ['Spiked tail','Clears tables',5,-1,L('M250 246Q330 262 346 204','#5aa832',20)+C(346,196,19,'#68706f')+rep([0,60,120,180,240,300],a=>G(`translate(346 196) rotate(${a})`,P('M-6 -16L0 -33L6 -16Z','#dfe4ec')))],
 ['Fire breath','Spicy burps',9,4,G('translate(196 230) rotate(78)',P('M-8 0Q-44 90 -10 166Q-6 130 8 172Q12 130 32 150Q36 70 8 0Z','#ff5a1f')+P('M-5 4Q-22 70 2 124Q20 70 5 4Z','#ffd83b'))],
 ['Crab claws','Also opens jars',6,3,rep([1,-1],s=>G(`translate(200 0) scale(${s} 1)`,L('M58 218Q84 214 92 190','#e2472f',11)+P('M84 192Q72 156 100 142Q96 162 104 168Q112 158 110 144Q134 160 112 194Z','#ff5f45')))],
 ['Tiny bow tie','Formal occasions',1,5,P('M200 252L176 240V266ZM200 252L224 240V266Z','#ff6fb5')+C(200,252,5,'#c42f7d')],
 ['Roller skates','Terrifying downhill',2,5,rep([150,214],x=>P(`M${x} 262h12v10h24v14h-36Z`,'#fff')+R(x,272,36,4,'#3fd0ff')+C(x+8,290,5.5,'#e0253f')+C(x+28,290,5.5,'#e0253f'))]]},
{n:'Zombie squad',verb:'Build a squad that outlives the apocalypse',kind:'Team',
 bg:R(0,0,400,300,'#e9875a')+C(200,96,44,'#ffd28a')+city('#8d4a55','#a05a5c')+R(0,216,400,84,'#5c4350')+rep([[22,212],[378,214]],([x,y])=>man(x,y,{s:.62,skin:'#8fbf7a',shirt:'#5d6b57',sad:1})),
 base:man(200,286,{shirt:'#d8b04a',hair:'#3a2416',x:L('M20 -34L36 -84','#8a5a37',5)}),
 items:[
 ['Armored school bus','Detention on wheels',9,-3,R(96,128,220,88,'#ffc21a',10)+R(96,186,220,30,'#d99a00',6)+rep([0,1,2,3,4],i=>R(108+i*36,142,28,24,'#39455e',3)+L(`M${108+i*36} 154h28`,'#c9ced8',3))+R(292,142,18,58,'#39455e',3)+C(142,216,18,'#1c1726')+C(270,216,18,'#1c1726')+C(142,216,7,'#999')+C(270,216,7,'#999')+rep([0,1,2,3],i=>P(`M316 ${170+i*11}l20 5l-20 5Z`,'#c9ced8'))],
 ['Grandma with a chainsaw','Been waiting for this',9,1,man(150,284,{shirt:'#b06fd0',pants:'#8a4fa8',hair:'#eee',x:C(0,-98,7,'#eee')+L('M-9 -79h7M2 -79h8','#333',1.5)+R(14,-46,20,14,'#ff6a1f',3)+R(32,-43,34,7,'#dfe4ec',3)})],
 ['Field medic','Has bandages and opinions',8,1,man(250,284,{shirt:'#fff',hair:'#1b1030',skin:'#a8703f',x:R(-3,-58,6,18,'#e0253f')+R(-9,-52,18,6,'#e0253f')+R(18,-34,22,16,'#fff',3)+R(27,-31,4,10,'#e0253f')+R(24,-28,10,4,'#e0253f')})],
 ['Rooftop sniper','Never misses, never talks',7,-2,R(176,112,40,8,'#8a6d3c',3)+man(196,128,{s:.72,shirt:'#4d6b3c',pants:'#3c5330',x:R(-17,-95,34,8,'#3c5330',4)+R(0,-60,62,5,'#222')+R(14,-67,14,6,'#222')})],
 ['Attack goose','Fears nothing',6,3,G('translate(104 262)',E(0,6,23,14,'#fff')+L('M16 2Q28 -14 22 -32','#fff',9)+C(23,-36,8,'#fff')+P('M29 -39l15 4l-15 4Z','#ff8a1f')+C(25,-38,1.8,'#111')+L('M17 -43l8 2','#111',2)+P('M-10 2Q-34 -12 -30 -26Q-10 -22 8 2Z','#dfe7ee')+L('M-4 20v8M7 20v8','#ff8a1f',3))],
 ['Flamethrower guy','Marshmallows anyone?',8,1,man(300,282,{shirt:'#c23a2c',hair:'#8a3a12',back:R(-22,-64,12,34,'#8a93a6',5),x:R(10,-46,34,7,'#444',3)})+flame(344,240,1,-90)],
 ['Dog in a helmet','Employee of the month',6,3,E(246,280,20,10,'#8a5a37')+R(232,284,6,11,'#6e4526')+R(254,284,6,11,'#6e4526')+C(268,266,11,'#8a5a37')+P('M256 264a12 12 0 0 1 24 0Z','#4d6b3c')+C(271,267,1.8,'#111')+C(279,270,2.5,'#111')],
 ['Barbed barricade','Home sweet home',5,4,rep([30,350],x=>L(`M${x-20} 292L${x+20} 250M${x+20} 292L${x-20} 250`,'#8a5a37',8))+L('M10 262Q30 252 50 262M330 262Q350 252 370 262M10 276Q30 268 50 276M330 276Q350 268 370 276','#dfe4ec',3)],
 ['Guy who trips a lot','You only need to outrun him',2,3,G('rotate(84 96 288)',man(96,330,{s:.9,shirt:'#3fa0c9',hair:'#d9a441',sad:1}))],
 ['Influencer','Livestreams your hideout',0,2,man(62,272,{s:.95,shirt:'#ff8fc4',pants:'#fff',hair:'#ffd83b',x:L('M-20 -60L-32 -88','#e6a97c',8)+R(-39,-104,12,20,'#1b1030',2)+R(-37,-102,8,15,'#8ff5ff')})]]},
{n:'Heist crew',verb:'Build the crew for one last job',kind:'Team',
 bg:R(0,0,400,300,'#35607a')+R(0,226,400,74,'#24465b')+C(200,118,84,'#8fa3ad')+C(200,118,72,'#b9c7cf')+C(200,118,24,'#73868f')+rep([0,45,90,135],a=>G(`translate(200 118) rotate(${a})`,R(-40,-4,80,8,'#73868f',4)))+rep([...Array(12).keys()],i=>C(200+78*Math.cos(i*.5236),118+78*Math.sin(i*.5236),4,'#5e707a')),
 base:man(200,286,{shirt:'#26222f',pants:'#26222f',x:P('M-16 -76a16 18 0 0 1 32 0v8h-32Z','#26222f')+R(-11,-83,23,8,'#e6a97c',4)+C(-5,-79,2,'#111')+C(6,-79,2,'#111')+E(28,-34,13,15,'#c9a25e')+T('$',28,-28,15,'#5d431a')}),
 items:[
 ['Teen hacker','In the mainframe already',9,1,man(146,284,{shirt:'#17a35b',hair:'#1b1030',x:P('M-18 -74a18 20 0 0 1 36 0l-5 -6a13 14 0 0 0 -26 0Z','#0f7d43')+R(-16,-50,34,20,'#1b1030',2)+T('01',1,-35,13,'#8dff4f')})],
 ['Getaway driver','Parked illegally, engine on',8,-1,P('M262 236v-20l16-4l16-22h50l18 22l22 6v18Z','#e0253f')+P('M284 212l13-16h20v16ZM322 196h19l12 16h-31Z','#bfeaff')+C(288,238,13,'#1c1726')+C(358,238,13,'#1c1726')+C(288,238,5,'#aaa')+C(358,238,5,'#aaa')+C(306,206,6,'#e6a97c')],
 ['Master safecracker','Listens with a stethoscope',8,1,man(254,284,{shirt:'#8a5a37',pants:'#4b3220',hair:'#bbb',x:L('M-12 -74Q-16 -50 4 -50Q22 -50 24 -40','#111',2.5)+C(25,-37,5,'#dfe4ec')+P('M-7 -73q7 -5 15 0q-7 4 -15 0Z','#999')})],
 ['Rope acrobat','Allergic to floors',7,1,L('M92 0V86','#e8dcc0',3)+G('translate(92 46) rotate(180)',man(0,0,{s:.95,shirt:'#8b3fe0',pants:'#8b3fe0',hair:'#e0253f'}))],
 ['Guard on the inside','Cost one sandwich',7,1,man(308,284,{shirt:'#2c4fa8',pants:'#1f3879',x:P('M-17 -88q17 -14 34 0v5h-34Z','#1f3879')+R(-18,-84,30,4,'#111')+P('M-9 -56l4 -5l4 5l-4 6Z','#ffc928')+L('M14 -84q-6 6 -8 4','#111',0)})],
 ['Drone swarm','They hum the theme song',6,2,rep([[300,46],[346,88],[264,26]],([x,y])=>R(x-13,y-4,26,10,'#1b1030',4)+C(x,y+3,3.5,'#ff3b5c')+L(`M${x-20} ${y-8}h14M${x+6} ${y-8}h14`,'#dfe4ec',3)+L(`M${x-13} ${y-7}v5M${x+13} ${y-7}v5`,'#1b1030',2))],
 ['Giant magnet','The vault comes to you',7,-1,G('translate(46 150) rotate(90)',P('M-34 34V0A34 34 0 0 1 34 0V34H14V0A14 14 0 0 0 -14 0V34Z','#e0253f')+R(-34,-54,20,0,'#fff')+R(-34,24,20,12,'#eef2f6')+R(14,24,20,12,'#eef2f6'))+L('M4 118q-6 0 0 0M14 130q8 8 0 16M14 156q8 8 0 16','#fff',3)],
 ['Cat burglar','An actual cat',5,3,E(352,278,16,13,'#26222f')+C(352,260,11,'#26222f')+P('M343 255l-1-12l9 5ZM353 248l9-5l-1 12Z','#26222f')+C(348,259,2.4,'#ffe53b')+C(356,259,2.4,'#ffe53b')+L('M366 284Q386 280 380 258','#26222f',5)+E(338,284,6,7,'#c9a25e')],
 ['Mime','Silent, which helps',3,2,man(98,284,{shirt:'#fff',pants:'#1b1030',skin:'#fff',x:rep([0,1,2,3],i=>R(-16,-60+i*9,32,4,'#1b1030'))+R(-14,-97,28,6,'#1b1030',3)+E(0,-97,12,5,'#1b1030')+C(-9,-74,2.6,'#ff8fa8')+C(10,-74,2.6,'#ff8fa8')+R(-32,-70,8,11,'#fff',3)+R(24,-70,8,11,'#fff',3)})],
 ['Guy with a kazoo','Will not stop',0,2,man(50,288,{s:.95,shirt:'#ffc928',hair:'#c9541c',x:R(4,-74,18,6,'#2f6bff',3)})+rep([[86,206],[98,192]],([x,y])=>E(x,y,5,4,'#fff')+L(`M${x+4} ${y}v-15l8 3`,'#fff',2.5))]]},
{n:'Worst vacation',verb:'Build the WORST vacation. Awful is good',kind:'Silly',
 bg:R(0,0,400,300,'#8ed8ef')+C(56,48,24,'#fff0a0')+R(0,150,400,60,'#2d9cc4')+L('M20 170q10-6 20 0t20 0M180 164q10-6 20 0t20 0M310 182q10-6 20 0t20 0','#9fe0f2',3)+P('M0 206Q200 186 400 206V300H0Z','#f6dc9c'),
 base:L('M150 262L176 232H226L244 206','#c98a4b',6)+L('M182 234V262M222 234V262','#8a5a37',5)+R(176,226,54,8,'#e85a6b',4)+G('translate(222 222) rotate(-62)',R(-9,-4,18,34,'#4fa3d9',7)+C(0,-15,12,'#f0bd92')+C(-5,-16,1.7,'#111')+C(4,-16,1.7,'#111')+L('M-4 -9Q0 -12 4 -9','#111',1.6))+R(172,218,38,9,'#f0bd92',4),
 items:[
 ['Shark in the shallows','Six feet from you',8,-1,P('M80 192Q100 142 128 140Q120 166 134 192Z','#5f7183')+P('M112 150Q118 144 128 140Q120 166 134 192H116Z','#46566a')+L('M66 194q12-7 24 0t24 0t24 0','#e4f8ff',4)],
 ['Erupting volcano','Right behind the resort',9,-3,P('M248 152L300 62H336L392 152Z','#7a4a3c')+P('M318 62H336L392 152H340Z','#5d362b')+P('M298 64H338L330 92L322 78L314 106L306 80Z','#ff5a1f')+L('M318 60Q300 20 276 30M318 60Q326 14 352 24','#ff8a1f',8)+C(318,24,16,'#5b4f5c')+C(338,10,18,'#6b5f6c')+C(300,8,15,'#6b5f6c')],
 ['Permanent storm','Only above your chair',7,2,cloud(168,84,2,'#565c74')+L('M176 116l-6 18M196 116l-6 18M232 116l-6 18M248 112l-6 18','#3f6fd9',4)+P('M214 108L200 142H212L204 172L230 132H216L226 108Z','#ffe53b')],
 ['Seagull gang','They have your fries',6,4,rep([[120,216],[272,262],[304,244]],([x,y])=>E(x,y,15,9,'#fff')+C(x+13,y-10,7,'#fff')+P(`M${x+18} ${y-12}l11 3l-11 3Z`,'#ff9d1f')+C(x+14,y-12,1.5,'#111')+L(`M${x+9} ${y-17}l7 2`,'#111',2)+P(`M${x-4} ${y-4}q-20 -2 -18 8q12 2 18 -2Z`,'#a9b6c4')+L(`M${x-3} ${y+8}v7M${x+4} ${y+8}v7`,'#ff9d1f',2))+L('M330 232l6-12M334 234l8-10','#ffc928',4)],
 ['Smoking airplane','Your ride home',8,-2,G('translate(140 46) rotate(12)',R(-46,-10,92,22,'#fff',11)+P('M-44 -6l-14 -22h14l14 20Z','#e0253f')+P('M-6 4L-28 32H-10L20 6Z','#c4cdd8')+rep([0,1,2,3,4],i=>C(-20+i*12,-1,3,'#4fa3d9')))+C(88,26,12,'#555')+C(68,16,15,'#666')+C(44,12,18,'#777')],
 ['Jellyfish parade','Free hugs',6,3,rep([[40,246,'#ff8fd0'],[72,272,'#b68cff'],[30,284,'#8ff0e0']],([x,y,c])=>P(`M${x-14} ${y}a14 14 0 0 1 28 0Z`,c)+L(`M${x-8} ${y+2}q-4 6 0 12M${x} ${y+2}q-4 7 0 14M${x+8} ${y+2}q-4 6 0 12`,c,3)+C(x-4,y-5,1.6,'#111')+C(x+5,y-5,1.6,'#111'))],
 ['Tent with a hole','Five-star reviews were fake',5,-1,P('M288 232L336 158L388 232Z','#e07a2f')+P('M336 158L388 232H350Z','#b85b18')+P('M336 158L322 232H350Z','#43270f')+P('M302 206l8-9l7 7l-3 9l-9 2Z','#8ed8ef')+L('M298 214l10 5','#fff',3)],
 ['Extreme sunburn','Shaped like your phone',5,2,G('translate(222 222) rotate(-62)',C(0,-15,12.5,'#ff3d2e')+C(-5,-16,1.7,'#111')+C(4,-16,1.7,'#111')+L('M-5 -8Q0 -13 5 -8','#111',2))+R(172,218,38,9,'#ff3d2e',4)+L('M236 190l8-10M248 200l12-4M224 184l0-12','#ff3d2e',3)],
 ['Karaoke neighbor','One song. All night',7,3,man(360,290,{s:.95,shirt:'#ffe53b',pants:'#ff6fb5',hair:'#444',x:L('M20 -56L10 -70','#e6a97c',8)+C(8,-72,4,'#111')+E(0,-70,4,5,'#611')})+R(310,258,26,32,'#26222f',3)+C(323,267,5,'#888')+C(323,280,8,'#888')],
 ['Nice fruity drink','Ruins it by being good',0,4,P('M254 268h22l-4 24h-14Z','#ffb02e')+P('M254 268h22l-1 7h-20Z','#ff6f5e')+L('M268 268l7 -16','#fff',3)+P('M248 262a11 8 0 0 1 20 -4Z','#ff6fb5')+C(277,267,5,'#17a35b')]]},
{n:'Cursed sandwich',verb:'Build a sandwich nobody should eat',kind:'Silly',stack:1,
 bg:R(0,0,400,300,'#ff9fb5')+rep([0,1,2,3,4,5,6,7],i=>R(i*50,0,25,300,'#ffb0c2'))+R(0,250,400,50,'#b8405f')+E(200,256,138,17,'#e9eef2')+E(200,253,112,11,'#cfd8df'),
 base:'',
 items:[
 ['Live octopus','It is looking at you',9,30,y=>L(`M110 ${y+18}q-26 6 -18 24M290 ${y+18}q26 6 18 24M140 ${y+22}q-14 14 -4 22M258 ${y+22}q16 12 6 22`,'#b04fd6',11)+P(`M108 ${y+28}Q112 ${y} 200 ${y}T292 ${y+28}Z`,'#c76be8')+eye(184,y+15,7)+eye(214,y+15,7)],
 ['Whole fish','Bones, scales, regrets',6,26,y=>P(`M110 ${y+13}Q190 ${y-8} 280 ${y+13}L306 ${y}V${y+27}L280 ${y+13}Q190 ${y+34} 110 ${y+13}Z`,'#7fa9bf')+C(132,y+11,4,'#fff')+C(132,y+11,2,'#111')+L(`M170 ${y+6}q7 7 0 14M195 ${y+5}q7 8 0 16M220 ${y+6}q7 7 0 14`,'#547e94',3)],
 ['Ghost pepper lava','Still bubbling',8,20,y=>P(`M104 ${y+4}Q200 ${y-4} 296 ${y+4}V${y+18}q-5 22 -12 0q-8 4 -14 0q-6 32 -14 0H150q-7 26 -14 0q-8 4 -14 0q-7 18 -18 0Z`,'#ff3d1f')+rep([130,170,215,258],x=>C(x,y+9,5,'#ffc21a'))],
 ['Gummy worm pasta','Al dente, somehow',6,20,y=>rep(['#ff4f8b','#8dff4f','#ffc928','#3fd0ff','#ff8a1f'],(c,i)=>L(`M${104+i*36} ${y+12}q12 -16 24 0t24 0t10 10`,c,8))],
 ['Ancient blue cheese','Older than you are',5,18,y=>P(`M106 ${y+2}H296L288 ${y+18}H112Z`,'#f1ecc4')+rep([128,160,188,222,250,274],(x,i)=>C(x,y+9+i%2*3,4,'#4b7fa8'))+L(`M140 ${y-4}q5 -7 0 -14M240 ${y-4}q5 -7 0 -14`,'#8ba84f',0)],
 ['Toothpaste swirl','Minty fresh tuna taste',5,14,y=>rep([...Array(8).keys()],i=>E(120+i*23,y+7,15,8,i%2?'#fff':'#39d0c8'))],
 ['Slice of birthday cake','Candle still lit',7,38,y=>R(126,y+2,148,34,'#f7cf8d',3)+R(126,y+15,148,7,'#ff8fc4')+P(`M122 ${y}H278V${y+8}q-10 9 -20 0q-10 9 -20 0q-10 9 -20 0q-10 9 -20 0q-10 9 -20 0q-10 9 -20 0q-10 9 -20 0q-8 6 -18 0Z`,'#fff')+L(`M268 ${y+14}l34 -9`,'#3fa0ff',5)+C(306,y+3,5,'#ffb300')],
 ['Glitter mayo','Sparkles on the way out too',4,12,y=>P(`M102 ${y+6}Q200 ${y-6} 298 ${y+6}Q300 ${y+16} 280 ${y+12}H122Q100 ${y+16} 102 ${y+6}Z`,'#fff7d6')+rep([...Array(12).keys()],i=>C(114+i*16,y+6+i%3*2,2.4,['#ff4f8b','#3fd0ff','#ffc928','#8b3fe0'][i%4]))],
 ['One gym sock','Not a clean one',3,20,y=>P(`M106 ${y+3}H230Q280 ${y+1} 300 ${y+14}Q302 ${y+22} 284 ${y+20}H106Z`,'#eef0ea')+R(114,y+3,6,17,'#e0253f')+R(126,y+3,6,17,'#2f6bff')+E(270,y+14,13,5,'#c9c7a0')],
 ['Crisp lettuce','Annoyingly healthy',0,12,y=>P(`M100 ${y+5}q8 -9 18 0q9 -9 18 0q9 -9 18 0q9 -9 18 0q9 -9 18 0q9 -9 18 0q9 -9 18 0q9 -9 18 0q9 -9 18 0q9 -9 18 0q9 -9 16 0Q300 ${y+14} 288 ${y+12}H112Q98 ${y+14} 100 ${y+5}Z`,'#5fcf4a')]]}
];
// Upgrades from more.js are drawn with emoji: a row of badges on the original scenes, sprites around the new ones.
const emo=(t,x,y,z)=>`<text x="${x}" y="${y}" font-size="${z}" text-anchor="middle" dominant-baseline="central">${t}</text>`;
const SPOT=[[55,105],[345,105],[60,235],[340,235],[125,60],[275,60],[130,262],[270,262],[200,42],[200,272],[30,170],[370,170],[92,165],[308,165],[35,45],[365,45]];
MORE.extra.forEach((a,c)=>{const N=CATS[c].items.length;a.forEach((x,k)=>{CATS[c].items[N+k]=[x[0],x[1],+x[2],9,C(26+k*49.7,26,22,'#fff','stroke="#2a1145" stroke-width="2"')+emo(x[3],26+k*49.7,27,27),x[3]]})});
MORE.cats.forEach(m=>CATS.push({n:m.n,verb:m.verb,kind:m.kind,bg:R(0,0,400,300,m.bg[0])+E(200,290,290,95,m.bg[1]),base:emo(m.e,200,160,120),
 items:m.items.map((x,k)=>[x[0],x[1],+x[2],9,emo(x[3],SPOT[k][0],SPOT[k][1],50),x[3]])}));
// Full picture of a category with the given item indexes applied
function pic(c,its,cls='scene',label=''){
 const K=CATS[c],all=its;let s=K.bg;if(K.stack)its=its.filter(i=>!K.items[i][5]);
 if(K.stack){
  let y=226,m=P('M106 228H294V238Q294 250 280 250H120Q106 250 106 238Z','#d99a55')+R(106,226,188,6,'#f6deb0',3),tot=its.reduce((a,i)=>a+K.items[i][3],0),k=Math.min(1,150/Math.max(tot,1));
  let inner=m;its.forEach(i=>{y-=K.items[i][3];inner+=K.items[i][4](y)});
  inner+=P(`M104 ${y+2}Q104 ${y-44} 200 ${y-44}T296 ${y+2}Z`,'#e3a55f')+P(`M240 ${y-40}Q296 ${y-32} 296 ${y+2}H262Q268 ${y-26} 240 ${y-40}Z`,'#c9853f')+rep([[150,-26],[180,-34],[212,-32],[244,-22],[196,-18]],([x,d])=>E(x,y+d,4,2.5,'#fff3d4'));
  s+=k<1?G(`translate(${200-200*k} ${250-250*k}) scale(${k})`,inner):inner;s+=all.filter(i=>K.items[i][5]).map(i=>K.items[i][4]).join('');
 }else{
  const a=its.map(i=>[K.items[i][3],K.items[i][4]]);a.push([0,K.base]);
  s+=a.sort((x,y)=>x[0]-y[0]).map(x=>x[1]).join('');
 }
 return `<svg class="${cls}" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${label}">${s}</svg>`;
}
// One item alone; fitThumbs() crops it after it is on the page
function thumb(c,i){const e=CATS[c].items[i][5];if(e)return `<svg class="thumb" viewBox="0 0 120 104" aria-hidden="true">${emo(e,60,54,72)}</svg>`;const t=CATS[c].items[i][4];return `<svg class="thumb" data-fit viewBox="0 0 400 300" aria-hidden="true"><g>${typeof t=='function'?t(150):t}</g></svg>`}
function fitThumbs(){document.querySelectorAll('svg[data-fit]').forEach(s=>{const b=s.firstElementChild.getBBox();s.setAttribute('viewBox',`${b.x-10} ${b.y-10} ${b.width+20} ${b.height+20}`);s.removeAttribute('data-fit')})}
