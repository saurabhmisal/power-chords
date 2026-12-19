// Original flat illustrations. Coordinates are local to the centre of each object.
// The stable skill ID selects the composition on its tile and detail page.
const ink='#18140f', white='#fffcf6', orange='#ff671c', peach='#ffca9e', dots='url(#dots)';
const path=(d,fill='none',width=2.6)=>`<path d="${d}" fill="${fill}" stroke-width="${width}"/>`;
const rect=(x,y,w,h,fill=white,r=4,width=2.6)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke-width="${width}"/>`;
const disk=(x,y,r,fill=white,width=2.6)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke-width="${width}"/>`;
const at=(x,y,art,angle=0,k=1)=>`<g transform="translate(${x} ${y}) rotate(${angle}) scale(${k})">${art}</g>`;
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const tick=path('M-11 0l7 7 15-16','none',4);
const ok=disk(0,0,19,orange)+tick;
const plus=path('M-7 0H7M0-7V7');
const audio=repeat(11,i=>{const h=[2,6,12,7,16,9,4,14,9,6,2][i];return path(`M${i*6-30} -${h}v${2*h}`,'none',3.5)});
const lines=path('M-25-10H25M-25 0H25M-25 10H7','none',3);
const text=path('M-15-5H15M-15 5H3','none',3);
const graph=path('M-32 17L-14-3 0 6 29-21M16-21H29V-8','none',4);
const bars=rect(-31,0,15,20,peach,1)+rect(-8,-12,15,32,white,1)+rect(15,-24,15,44,orange,1)+path('M-38 21H37');
const pie=disk(0,0,25,white)+path('M0 0V-25A25 25 0 0 1 25 0Z',orange)+path('M0 0L-16 19A25 25 0 0 1-25 0Z',peach);
const user=disk(0,-8,9,white)+path('M-17 15Q-16 1 0 1T17 15Z',orange);
const pin=path('M0 23C-7 13-18 1-18-9A18 18 0 0 1 18-9C18 1 7 13 0 23Z',orange)+disk(0,-9,6);
const lens=disk(0,0,23,white,4)+path('M17 17L36 36','none',8)+path('M-13-4Q-11-11-4-13');
const pointer=path('M-14-22L20 4 6 5 14 19 5 24-3 9-13 20Z',orange);
const spark=path('M0-12Q1-2 10 0Q1 1 0 12Q-1 1-10 0Q-1-2 0-12Z',ink,1.5);
const rays=path('M-12-3L-21-8M-3-12L-6-22M8-10L14-18','none',3);
const code=path('M-12-12L-26 0-12 12M12-12L26 0 12 12M4-16L-5 16','none',4);
const edit=path('M-5-28H5V22L0 33-5 22Z',orange)+path('M-5 21H5M-5-19H5');
const chat=(content,color=white)=>path('M-38-26H38Q47-26 47-17V17Q47 26 38 26H-10L-28 39V26H-38Q-47 26-47 17V-17Q-47-26-38-26Z',color)+content;
const file=(content,color=white)=>path('M-35-44H16L35-25V44H-35Z',color)+path('M16-44V-25H35',peach)+content;
const notes=file(rect(-24,-28,28,7,orange,1,0)+lines+path('M-25 25H15'));
const list=repeat(3,i=>at(0,i*21-21,rect(-24,-6,12,12,i===1?orange:white,2,2)+path('M-3 0H23')+(i!==1?at(-17,0,tick,0,.44):'')));
const board=rect(-37,-42,74,87)+rect(-15,-48,30,13,orange)+at(0,4,list);
const app=(content,color=white)=>rect(-62,-39,124,78,color,6)+path('M-61-22H61')+repeat(3,i=>disk(i*8-50,-30,2,i===0?orange:ink,0))+at(0,8,content);
const image=rect(-23,-17,46,34,white,2)+disk(11,-7,4,orange,0)+path('M-21 14L-7-6 2 6 8 0 21 14Z',orange,2);
const layout=app(at(-29,0,image)+rect(3,-16,46,5,ink,1,0)+rect(3,-5,29,4,ink,1,0)+rect(3,6,38,13,orange,3,2));
const phone=(content)=>rect(-26,-48,52,96,white,8)+path('M-7-40H7M-6 40H6')+content;
const calendar=rect(-52,-38,104,76,white,6)+rect(-52,-38,104,19,orange,4)+path('M-30-45V-31M30-45V-31','none',5)+repeat(10,i=>rect(i%5*18-41,Math.floor(i/5)*20-9,10,10,i===3||i===7?orange:peach,2,0));
const clock=disk(0,0,24,white)+path('M0-15V0L10 5','none',3.5)+disk(0,0,2,ink);
const node=(color=white)=>rect(-13,-10,26,20,color,4);
const tree=path('M0-20V0M-48 25V0H48V25M0 0V25')+at(0,-24,node(orange))+at(-48,25,node())+at(0,25,node(peach))+at(48,25,node());
const map=path('M-61-29L-21-41 21-28 61-41V29L21 41-21 28-61 41Z',white)+path('M-21-41L21-28V41L-21 28Z',peach)+path('M-60-10L-21-19 21 14 60 3M-48 37L-31-38M48 32L29-29','none',1.5);
const route=path('M-53 22Q-42-18-17 7T25 0L49-21','none',4)+disk(-53,22,5,orange)+disk(-17,7,5)+disk(25,0,5)+disk(49,-21,5,orange);
const cube=path('M0-40L44-18V22L0 44-44 22V-18Z',white)+path('M-44-18L0 4V44L-44 22Z',orange)+path('M0 4L44-18V22L0 44Z',peach);
const database=path('M-36-29V29C-36 47 36 47 36 29V-29Z',white)+path('M-36-29C-36-46 36-46 36-29S-36-12-36-29Z',orange)+path('M-36-11C-36 6 36 6 36-11M-36 9C-36 26 36 26 36 9')+disk(-23,-6,2,ink)+disk(-23,14,2,ink)+disk(-23,33,2,ink);
const mic=rect(-16,-33,32,50,orange,15)+path('M-26 0A26 26 0 0 0 26 0M0 26V38M-15 38H15M-16-16H-6M6-16H16M-16-7H-6M6-7H16');
const horn=path('M-30 10L-20 38H-6L-15 10Z',white)+rect(-50,-12,23,25,ink)+path('M-33-13L22-34V34L-33 13Z',orange)+path('M-22-7L9-18M33-14L44-23M36 0H50M33 15L44 25','none',3.5);
const plane=path('M-44-12L43-34 14 40-3 11-23 27-20 1Z',orange)+path('M-20 1L43-34-3 11-23 27Z',white);
const flag=path('M0 27V-29M0-28H33L24-16 33-4H0Z',orange)+path('M-11 27H11');
const globe=disk(0,0,44)+path('M0-44C-31-44-31 44 0 44S31-44 0-44M-44 0H44M0-44V44M-37-23Q0-12 37-23M-37 23Q0 12 37 23','none',2);
const bot=rect(-38,-26,76,56,white,12)+rect(-26,-14,52,24,ink,8)+disk(-12,-2,4,orange,0)+disk(12,-2,4,orange,0)+path('M-9 20H9M0-27V-37')+disk(0,-40,5,orange);
const briefcase=rect(-15,-37,30,26)+rect(-46,-22,92,57,orange,6)+path('M-46-2Q0 17 46-2')+rect(-6,0,12,14,white,2);
const chip=(inside)=>rect(-34,-23,68,46,orange,7)+inside;
const grid=rect(-44,-29,88,58,white,3)+rect(-43,-28,86,14,orange,1,0)+path('M-44-14H44M-44 0H44M-44 14H44M-16-13V29M16-13V29','none',2);
const magnify=(icon)=>lens+at(0,0,icon,0,.55);
const globePin=globe+at(21,-15,pin,8,.92);
const pencilPage=notes+at(33,6,edit,31,1.15);
const play=disk(0,0,19,orange)+path('M-5-9L10 0-5 9Z',white,2);
const chart=app(at(-29,0,pie,0,.76)+at(26,0,bars,0,.64));
const lensOver=(main,icon)=>at(-10,-4,main,-5)+at(39,12,magnify(icon),-5);
const sheet=(content)=>rect(-48,-37,96,74)+content;
const arrows=path('M-31-10H31L23-18M31 10H-31L-23 18','none',3);
const money=disk(0,0,20,orange)+path('M7-9H-3C-12-9-12 0-3 0H3C12 0 12 9 3 9H-7M0-13V13');
const checklist=file(at(0,6,list,0,.9));
const bubbles=at(29,-14,chat(text,orange),7,.92)+at(-33,9,chat(lines),-6,.96);
const table=sheet(grid);
const comparison=at(-42,-7,layout,-6,.76)+at(43,9,app(bars),6,.76);
const bug=rect(-16,-18,32,38,orange,14)+path('M0-5V19M-14-7H14M-8-17L-16-25M8-17L16-25M-16-8L-26-15M16-8L26-15M-16 0H-27M16 0H27M-16 9L-25 17M16 9L25 17');
const flask=path('M-11-32V-8L-33 27Q-36 35-27 35H27Q36 35 33 27L11-8V-32Z',white)+path('M-18-32H18M-17 4H17')+path('M-17 4L-32 28Q-34 35-27 35H27Q34 35 32 28L17 4Z',orange)+disk(-9,20,4)+disk(7,14,3)+disk(3,-12,3,peach);
const rocket=path('M-17 4L-32 21V36L-10 26H10L32 36V21L17 4Z',orange)+path('M-13 26Q-29-21 0-49Q29-21 13 26Z',white)+path('M-14-28Q-9-41 0-49Q9-41 14-28Z',orange)+disk(0,-6,9,peach)+path('M-8 32L0 49 8 32Z',orange);
const lock=rect(-12,-20,24,32,white,11)+rect(-21,-5,42,31,orange)+disk(0,8,3,ink)+path('M0 10V16');
const locations=at(-30,13,pin,-8,.69)+at(21,-14,pin,8,.94);
const gauge=disk(0,0,39)+path('M-27 1A27 27 0 0 1 27 1','none',5)+path('M0 0L18-17','none',4)+disk(0,0,6,orange)+rect(-14,14,28,7,orange,2,0);
const timeline=repeat(3,i=>at(0,i*19-19,rect(-42,-4,84,8,peach,4,0)+rect(i*21-42,-6,40,12,orange,4,2)));
const receipt=path('M-31-45H31V46L20 38 10 46 0 38-10 46-20 38-31 46Z',white)+at(0,-9,lines,0,.86)+path('M-20 15H-10M6 15H21','none',4);
const waveTrack=repeat(3,i=>at(0,i*17-17,disk(-45,0,4,i===1?orange:peach,0)+path('M-33 0H44','none',1.2)+at(i*15-9,0,audio,0,.44)));
const funnel=path('M-46-36H46L32-15H-32Z',orange)+path('M-29-9H29L15 11H-15Z',white)+path('M-12 17H12V31L-12 42Z',peach);
const mouse=at(43,24,pointer,-10,.95);
const poster=app(play);
const book=path('M0-29Q-23-40-52-30V32Q-24 22 0 33Q24 22 52 32V-30Q23-40 0-29Z',white)+path('M0-28V32')+at(-26,0,text)+at(26,0,user,0,.92);
const target=disk(0,0,34,white)+disk(0,0,24,orange)+disk(0,0,13)+disk(0,0,4,ink)+path('M0 0L44-44M29-29V-41L39-51V-39H51L41-29Z',orange);
const scenes={
 '01':bubbles+at(47,16,magnify(tick),-18,.96),
 '02':at(-23,-4,globe,-17)+at(46,10,sheet(bars),8,.88),
 '03':comparison+at(-6,25,magnify(plus),-26,.8),
 '04':at(-15,0,sheet(at(-22,-3,user)+at(18,0,text)), -8)+at(52,16,tree,6,.68),
 '05':at(-46,0,notes,-12,.94)+at(29,0,tree)+at(76,24,ok,0,.78),
 '06':at(-47,0,notes,-11,.87)+at(0,-9,grid,4,.92)+at(44,11,file(image),14,.84),
 '07':lensOver(notes,lines)+path('M-66-22V-43H-45M-66 20V41H-45M47-42H66V-22')+rect(-58,-4,98,7,orange,3,0),
 '08':path('M-59-25L0 2 51-27 63 22 0 2-54 29Z')+disk(0,2,19,orange)+at(0,2,plus)+at(-59,-25,node(peach))+disk(-54,29,12)+disk(51,-27,12)+at(63,22,node(peach)),
 '09':at(-9,0,book,-5,1.2)+at(40,9,magnify(text),-3,1.05),
 '10':at(-23,3,notes,-12)+at(21,-2,board,7)+at(64,8,edit,24,1.3),
 '11':at(0,1,map,3,1.16)+at(0,1,route,3,1.16)+at(-57,4,pin,-6,.8),
 '12':at(-9,0,sheet(timeline),-6,1.08)+at(36,-13,flag,6,1.15)+at(-63,21,ok,0,.86),
 '13':at(-8,0,rect(-49,-39,98,78)+path('M-49 0H49M0-39V39')+disk(-26,19,7,peach)+disk(-15,-17,10)+disk(25,11,6)+disk(26,-19,13,orange),-4)+mouse,
 '14':at(-33,1,flask,-9,1.17)+at(30,1,flask,10,1.17)+disk(-13,-43,4,peach)+disk(24,-38,5,orange),
 '15':at(-63,0,chip(code),-5,.8)+arrows+at(66,0,database,5,.75),
 '16':at(-15,-3,layout,-5,1.08)+at(57,9,phone(image),9,.92)+mouse,
 '17':at(-18,1,app(code),-6)+at(47,11,magnify(plus),-12),
 '18':at(-46,0,database,-7,.91)+at(44,-4,tree,0,.92)+path('M-10-1H42M0-8L8-1 0 6'),
 '19':at(-18,0,app(bug),-5)+at(50,12,magnify(tick),-14),
 '20':at(-42,3,checklist,-12,.98)+at(27,-1,rocket,35,1.14)+at(72,31,spark,0,.75),
 '21':at(-21,1,layout,-5)+at(53,0,phone(text),9)+at(16,14,edit,35,1.17),
 '22':at(-34,-5,phone(at(0,-10,image,0,.8)+rect(-16,12,32,11,orange)),-9)+at(30,5,layout,6,.84)+mouse,
 '23':repeat(3,i=>at(55*i-55,0,path('M0-22V42','none',2)+at(0,-32,node(i===1?orange:white))))+path('M-55-9H0L-7-16M0 11H55L48 4M55 30H-55L-48 23'),
 '24':at(0,1,cube,0,1.1)+path('M-60-17V25M-65-17H-55M-65 25H-55M10-50L55-28M7-46L12-55M52-23L57-33')+at(69,12,edit,18),
 '25':at(0,-7,tree)+repeat(3,i=>at(i*48-48,19,disk(0,0,19,i===1?peach:white)+at(0,0,user,0,.75))),
 '26':at(-15,0,calendar,-5)+at(42,17,clock,8,1.22),
 '27':at(-12,-2,app(at(0,1,bot,0,.72)),-4)+mouse,
 '28':at(-58,-15,cube,-8,.64)+at(0,16,cube,0,.64)+at(58,-15,cube,8,.64)+path('M-30-21Q0-46 30-21M18-21H30L29-33'),
 '29':at(-27,1,board,-10)+at(37,-2,path('M0-39L36-25V-4Q36 24 0 43Q-36 24-36-4V-25Z',peach)+lock,9),
 '30':at(-42,-5,database,-5)+at(32,6,table,6,.98)+at(73,27,ok,0,.8),
 '31':at(-5,-2,chart,-4,1.17)+at(66,14,magnify(graph),-15,.8),
 '32':at(-28,-2,funnel,-6,1.13)+at(42,5,sheet(at(0,0,graph,0,.9)),7,.8),
 '33':at(-36,3,bot,-6)+at(38,0,board,9)+at(72,23,ok,0,.8),
 '34':at(-6,0,app(path('M-46 15L-26 4-10 12 8-5')+path('M8-5L46-20V19Z',peach)+path('M8-5L46-2','none',3)),-5,1.12)+at(63,16,clock,8,.98),
 '35':at(-16,0,receipt,-8)+at(27,15,money,0,1.34)+at(57,-21,ok,0,.82),
 '36':at(-32,1,rect(-31,-42,62,84)+rect(-21,-32,42,17,peach)+repeat(9,i=>rect(i%3*15-20,Math.floor(i/3)*15-7,10,10,i===8?orange:white,2,2)),-9)+at(35,0,money,8,1.52),
 '37':at(-42,-5,app(bars),-7,.82)+at(37,4,gauge,8,1.1),
 '38':at(0,0,calendar,-3,1.22)+at(2,15,rect(-55,-14,110,29)+repeat(3,i=>at(i*32-32,0,user,0,.7)),-3),
 '39':at(-49,-3,mic,-7,1.13)+at(24,0,file(at(0,-5,audio,0,.8)+at(0,22,text)),6)+at(67,26,ok,0,.78),
 '40':at(-36,-3,chat(lines),-6,.89)+at(42,4,chat(audio,orange),5,.94),
 '41':at(-7,0,app(waveTrack),-4,1.17)+at(66,13,chip(audio),7,.81),
 '42':at(-7,4,poster,5)+at(-10,-35,rect(-61,-7,122,15,orange,2)+repeat(5,i=>path(`M${i*22-50} 6l10-12`,'none',5)),-12)+at(62,20,image,10,.83),
 '43':at(-17,0,app(graph),-6)+at(49,7,magnify(bars),-8),
 '44':at(-6,-5,horn,-14,1.42)+at(65,28,spark)+at(-86,1,rays,-67),
 '45':at(-40,3,rect(-38,-27,76,54)+path('M-37-25L0 3 37-25M-37 26L-11-5M37 26L11-5'),-9)+at(40,2,plane,5,1.25),
 '46':at(-39,4,sheet(bars),-7,.92)+at(39,0,target,4),
 '47':at(-32,3,briefcase,-8)+at(34,0,checklist,9)+at(70,23,magnify(tick),-16,.75),
 '48':at(-40,6,chat(user),-6,.88)+at(37,-8,chat(text,orange),7,.93)+at(68,30,ok,0,.73),
 '49':at(0,0,map,-5,1.22)+at(-10,-11,pin,0,1.28)+at(58,9,magnify(plus),-12,.9),
 '50':at(0,0,map,5,1.28)+at(0,0,route,5,1.25)+path('M-22 11L-12-24 35-17M29-1L38 33','none',4)+disk(-12,-24,6,orange)+disk(38,33,5,orange),
 '51':at(-10,3,globePin,-12,1.1)+at(46,16,chip(at(0,0,bars,0,.66)),4),
 '52':at(-26,2,map,-8,.91)+at(-50,-9,pin)+at(36,-2,pencilPage,7,.97)
};

export function illustration({id}) {
  const scene=scenes[id];
  if(!scene)throw Error('Missing skill illustration '+id);
  const side=Number(id)%2 ? 1 : -1;
  const paper=disk(-side*26,-2,55,peach,0)+disk(side*39,4,48,dots,0);
  const accents=at(96*side,-29,spark,0,.78)+at(-side*99,21,plus,0,.8)+at(-side*86,-24,rays,side*20,.72);
  return `<svg class="skill-art" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg" width="320" height="136" viewBox="0 0 320 136">
  <defs><pattern id="dots-${id}" patternUnits="userSpaceOnUse" width="6" height="6"><circle cx="2" cy="2" r="1.1" fill="#cc500e"/></pattern></defs>
  <g transform="translate(160 68)" stroke="${ink}" fill="none" stroke-linejoin="round" stroke-linecap="round">
    ${paper.replace('url(#dots)',`url(#dots-${id})`)}
    ${accents}
    ${scene}
  </g>
</svg>\n`;
}

// Keep each pictogram close to the actual input/output label, even after reordering.
const subjects=[
 [/permission|authorized .*access|policy|policies|guardrail|constraint|consent to|usage rights|security|runtime access|risk/i,'shield-check'],
 [/interview|question|support ticket|complaint|feedback|conversation|prompt/i,'messages-square'],
 [/video|storyboard|script$|render files/i,'clapperboard'],
 [/audio|voice|stems|diarization|pronunciation/i,'audio-lines'],
 [/geocoded|geograph|map data|map references|gps|location|site visits|boundaries/i,'map-pin'],
 [/road|route|topology|journey|swimlane/i,'route'],
 [/roadmap|milestone|deadline|time |cadence|freshness|schedule|capacity|staffing/i,'calendar-range'],
 [/schema|structured|data set|dataset|SQL|CRM|identifier|corpus|data classification/i,'database'],
 [/language|market|website|url|competitor|channel/i,'globe'],
 [/revenue|billing|price|pricing|cost|tax|economics|payment/i,'calculator'],
 [/metric|impact|comparison|estimate|scenarios|measurement|sizing|growth|funnel|sensitivity|baseline|throughput|report|performance|chart/i,'chart-no-axes-combined'],
 [/log|record|ledger|transcript|summary|summaries|notes|observation/i,'notebook-pen'],
 [/company|job|candidate|role description|application tracker/i,'briefcase-business'],
 [/actor|team|customer|user|owner|persona|profile|segment|cohort|population|stakeholder|audience/i,'users'],
 [/repository|code|stack|prototype|API|payload|runtime|SVG|JSON/i,'code'],
 [/diagram|system|network|graph|relationship|flow|dependencies|map|integration/i,'network'],
 [/scans|image|illustrat|screen|design|wireframe|asset/i,'panels-top-left'],
 [/experiment|hypothes|assumption|benchmark/i,'flask-conical'],
 [/test|checklist|criteria|requirements|steps|rubric|list|matrix|validation|tracker/i,'clipboard-check'],
 [/brief|document|PDF|PRD|contract|file|copy|specification|memo|plan|guide/i,'file-text'],
 [/scope|target|objective|goal|outcome|problem|case/i,'compass']
];
export function subjectIcon(label,fallback='folder-open') {
  return subjects.find(([pattern])=>pattern.test(label))?.[1] || fallback;
}

// Each overview pairs the guide's first input and output with a concrete action.
// Reuse the objects from the covers so the visitor can follow them into the guide.
const marked=(object,mark)=>at(-6,-3,object,-6,.94)+at(31,23,mark,6,.95);
const inspect=object=>lensOver(object,tick);
const profile=sheet(at(-21,0,user)+at(18,0,text));
const audience=at(-23,-7,user)+at(23,-7,user)+at(0,10,user,0,1.23);
const transcript=marked(notes,clock);
const stems=repeat(3,i=>at(0,32*(i-1),rect(-46,-13,92,26,i===1?orange:white,5)+at(0,0,audio,0,.6)));
const flows={
 '01':[marked(notes,at(0,0,chat(text,orange),0,.65)), 'Check observations', inspect(at(0,0,bubbles,0,.72)), marked(notes,user)],
 '02':[audience, 'Compare estimates', sheet(bars), marked(notes,pie)],
 '03':[at(0,0,comparison,0,.86), 'Check pricing', lensOver(layout,money), table],
 '04':[marked(notes,at(0,0,briefcase,0,.72)), 'Map decision makers', tree, profile],
 '05':[notes, 'Check the evidence', inspect(checklist), tree],
 '06':[at(-12,0,notes,-11)+at(12,0,file(image),8), 'Extract text', lensOver(notes,lines), board],
 '07':[file(image), 'Read the fields', lensOver(receipt,text), file(code)],
 '08':[at(-13,-3,notes,-12)+at(14,3,notes,10), 'Identify entities', lensOver(notes,user), tree],
 '09':[marked(database,lock), 'Check access', marked(book,lock), marked(chat(lines),ok)],
 '10':[marked(notes,user), 'Define requirements', board, pencilPage],
 '11':[audience, 'Trace each action', layout+mouse, map+route],
 '12':[target, 'Group opportunities', tree, sheet(timeline)],
 '13':[checklist, 'Weigh the evidence', inspect(notes), table],
 '14':[flask, 'Select participants', marked(audience,ok), marked(notes,flask)],
 '15':[tree, 'Map requests', app(arrows), marked(checklist,code)],
 '16':[notes, 'Sketch the interface', marked(layout,at(0,0,edit,25)), app(code)+mouse],
 '17':[app(code), 'Trace requests', lensOver(tree,code), marked(book,chip(code))],
 '18':[board, 'Map components', tree, marked(notes,at(0,0,cube,0,.65))],
 '19':[marked(notes,bug), 'Reproduce the bug', lensOver(layout,bug), marked(checklist,bug)],
 '20':[marked(notes,at(0,0,rocket,0,.68)), 'Verify release checks', inspect(board), marked(board,ok)],
 '21':[profile, 'Sketch alternatives', at(0,0,comparison,0,.86), marked(notes,image)],
 '22':[marked(notes,pointer), 'Connect screens', layout+mouse, phone(image)+at(24,18,pointer)],
 '23':[cube, 'Name participants', marked(profile,edit), app(at(0,0,tree,0,.68))],
 '24':[cube, 'Define materials', lensOver(cube,plus), app(at(0,0,cube,0,.57))],
 '25':[target, 'Break down tasks', board, tree],
 '26':[clock, 'List the actions', checklist, marked(board,clock)],
 '27':[marked(layout,lock), 'Choose an API', inspect(app(code)), marked(board,at(0,0,bot,0,.75))],
 '28':[at(-12,0,flag,0,1.45), 'Check available tools', marked(bot,ok), tree],
 '29':[audience, 'Limit access', marked(profile,lock), marked(grid,lock)],
 '30':[database, 'Find duplicates', lensOver(grid,lines), app(code)],
 '31':[grid, 'Define metrics', gauge, chart],
 '32':[database, 'Check event tracking', inspect(timeline), funnel],
 '33':[chat(text,orange), 'Build test cases', marked(board,flask), marked(checklist,at(0,0,bot,0,.75))],
 '34':[grid, 'Compare scenarios', sheet(graph), chart],
 '35':[profile, 'Check tax rules', lensOver(receipt,money), marked(receipt,ok)],
 '36':[at(0,0,money,0,1.8), 'Calculate margins', marked(grid,money), sheet(graph)],
 '37':[target, 'Assign owners', marked(board,user), chart],
 '38':[sheet(timeline), 'Check availability', marked(calendar,clock), calendar],
 '39':[mic, 'Transcribe speech', chat(audio), transcript],
 '40':[marked(notes,ok), 'Choose a voice', marked(chat(audio),user), file(audio)],
 '41':[file(audio), 'Separate tracks', app(waveTrack), stems],
 '42':[pencilPage, 'Gather footage', poster, sheet(at(-20,-8,image,0,.74)+at(20,-8,play,0,.74)+path('M-35 17H-5M6 17H35'))],
 '43':[layout, 'Match search terms', lensOver(chat(text),lines), marked(board,at(0,0,globe,0,.65))],
 '44':[audience, 'Choose channels', horn, marked(calendar,at(0,0,rocket,0,.68))],
 '45':[chat(text,orange), 'Write channel copy', pencilPage, marked(notes,at(0,0,horn,0,.77))],
 '46':[funnel, 'Find drop-offs', lensOver(funnel,graph), marked(board,flask)],
 '47':[profile, 'Review openings', lensOver(briefcase,user), marked(checklist,at(0,0,briefcase,0,.72))],
 '48':[marked(notes,at(0,0,briefcase,0,.72)), 'Draft real examples', marked(chat(lines),edit), marked(book,user)],
 '49':[globePin, 'Locate sources', lensOver(map,pin), marked(notes,pin)],
 '50':[map+route, 'Check connections', lensOver(route,plus), marked(map+route,ok)],
 '51':[marked(grid,pin), 'Choose a projection', globe, map+locations],
 '52':[map+locations, 'Group by region', globePin, marked(board,pin)]
};

function spot(object,kind='wf-spot') {
  return `<svg class="${kind}" aria-hidden="true" focusable="false" viewBox="-90 -66 180 132" width="126" height="92" fill="none" stroke="${ink}" stroke-linecap="round" stroke-linejoin="round">
    ${disk(0,0,54,'#ffdec1',0)}${at(-75,27,plus,0,.77)}${at(73,-39,spark,0,.75)}
    <g class="wf-object">${object}</g>
  </svg>`;
}
export function workflowStory(id) {
  if (!flows[id]) throw new Error('Missing illustrated workflow '+id);
  const [start,action,middle,end]=flows[id];
  return {action,art:[start,middle,end].map(object=>spot(object))};
}

// Method rows describe actions. Prefer a verb over the broad family icon.
const actionIcons=[
 [/eligibility|target users|actors and trust/i,'users'],
 [/guardrails|specify auth|trust boundaries/i,'shield-check'],
 [/success metrics|rollback metrics|chart types/i,'chart-no-axes-combined'],
 [/KPIs|denominators/i,'calculator'],
 [/go\/no-go|stopping and decision|staged verification/i,'clipboard-check'],
 [/error handling/i,'bug'],
 [/dependencies/i,'network'],
 [/declare intervention/i,'flask-conical'],
 [/audiences and channels/i,'megaphone'],
 [/^(?:draft UI|sketch|design|render|draw)|navigable screens/i,'panels-top-left'],
 [/scaffolding|source code|sql quer/i,'code'],
 [/error paths|bugs?|reproduce/i,'bug'],
 [/^(?:define|clarify|constrain|specify|narrow|establish|choose|pick|select|state)/i,'compass'],
 [/^(?:identify|find|locate|inspect|cross-check|review|retrieve)/i,'search'],
 [/^(?:separate|distinguish|deduplicate|segment|restrict|prioritize|normalize)/i,'filter'],
 [/^(?:map|trace|route|sequence|link|bind|join)/i,'waypoints'],
 [/^(?:write|draft|edit|document|summarize|annotate|record)/i,'notebook-pen'],
 [/^(?:compare|score|rank|profile|assess|evaluate|analyze|interpret)/i,'chart-no-axes-combined'],
 [/^(?:check|verify|validate|confirm|reconcile|critique)/i,'clipboard-check'],
 [/^(?:test|stress-test|model|run)/i,'flask-conical'],
 [/^(?:add|inventory|gather|collect|capture|attach)/i,'files'],
 [/^(?:build|implement|create|generate|convert|form|group|decompose)/i,'blocks'],
 [/^(?:explain|recommend|propose|cite|show|surface)/i,'messages-square'],
 [/^(?:plan|list|prepare|enumerate|assign)/i,'list-ordered'],
 [/^(?:calculate|estimate)/i,'calculator'],
 [/^(?:flag|preserve|apply)/i,'shield-check'],
 [/^(?:extract|mark)/i,'scan-text'],
 [/^(?:export|pass)/i,'send']
];
export function actionIcon(step,fallback) {
  return actionIcons.find(([pattern])=>pattern.test(step))?.[1] || subjectIcon(step,fallback);
}

// Small illustrations for the shortcut picker and the evidence panel.
export const shortcutArt=spot(at(-4,0,app(path('M-40-10L-26 1 -40 12M-16 13H6','none',5)),-6,.88)+at(34,20,pointer,0,1.15),'guide-art');
export const evidenceArt=spot(at(-9,2,notes,-9,.95)+at(14,1,disk(0,0,23,peach)+lens+at(0,2,tick,0,.95),7,1.15),'guide-art');

// Original illustrations for the homepage and library.
function catalogArt(name,width,height,art){
  return `<svg class="catalog-art" aria-hidden="true" focusable="false" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" fill="none" stroke="${ink}" stroke-linejoin="round" stroke-linecap="round">
    <defs><pattern id="${name}-screen" width="7" height="7" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.45" fill="${orange}" stroke="none"/></pattern></defs>
    ${art}
  </svg>`;
}

export function homeArt(){
  const stroke=(d,w,color=ink)=>`<path d="${d}" stroke-width="${w}" stroke="${color}"/>`;
  const band='M-91 3V-6C-91-102 91-102 91-6V3';
  const helmet=stroke(band,13)+stroke(band,5,orange)+stroke('M0-66V-88',5)+disk(0,-92,8,orange,4)
    +rect(-86,-58,172,120,white,44,4)+rect(-69,-39,138,83,ink,32,3)
    +[-1,1].map(side=>at(92*side,7,rect(-11,-26,22,52,orange,9,4)+path('M0-12V11','none',3))).join('')
    +[-30,30].map(x=>rect(x-7,-18,14,27,white,7,0)+rect(x-11,15,22,5,orange,3,0)).join('')
    +stroke('M-11 9Q0 23 11 9',4,white)+stroke('M-30-48H8M18-48H23',3);
  const guitar=path('M-55-46C-24-46-27-25 3-31Q21-43 35-37Q45-32 35-26Q13-18 34-7V11Q9 21 35 34Q43 42 30 44Q17 45 6 38C-19 23-28 54-61 50C-109 45-108-45-55-46Z',orange,4)
    +path('M-64-22Q-32-31 4-14L22-9V10L6 22Q-22 35-64 24Z',white,3)
    +rect(1,-11,189,22,peach,1,3)+repeat(11,i=>stroke(`M${13+15*i}-10V10`,1.8))
    +path('M188-11L235-24Q249-23 246-9L220 10H188Z',orange,3)
    +repeat(4,i=>disk(197+i*12,-15-i*3.3,4,white,2))
    +rect(-69,-13,9,29,ink,2)+rect(-35,-12,10,25,orange,2)
    +repeat(3,i=>stroke(`M-63 ${i*5-5}H194`,1.4))
    +disk(-46,36,4)+disk(-30,32,4)
    +at(120,9,rect(-19,-6,39,25,white,11,3.4)+repeat(3,i=>rect(-19+i*12,-17,14,22,white,7,3)));
  const boot=rect(-13,-17,26,31,ink,6)+path('M-34 17V11Q-32-6-11-5H9Q18-4 18 17Z',white,3.8)+path('M-33 10H17M-16-3V3M-7-3V3');
  const amp=rect(-49,-43,98,88,orange,7,3.5)+rect(-39,-17,78,50,ink,4)
    +rect(-23,-52,46,9,ink,3)+repeat(4,i=>disk(-30+17*i,-30,4))
    +repeat(5,i=>stroke(`M-29 ${i*8-8}H29`,1.4,peach));
  const music=stroke('M-9 8V-15L16-20V4M-8-8L15-13',4)+disk(-15,9,7,ink)+disk(10,5,7,ink);
  const arm=d=>stroke(d,35)+stroke(d,27,white);
  return catalogArt('stage',540,368,
    disk(258,181,152,'#ffdec1',0)+disk(377,167,102,'url(#stage-screen)',0)+disk(136,205,89,'url(#stage-screen)',0)
    +stroke('M43 338H455M467 338H488M196 350H328',3)
    +at(82,292,amp)+stroke('M110 263Q130 248 146 273C154 305 108 332 148 336Q180 339 175 301',4)
    +at(277,319,boot,0,1.03)+at(195,319,boot,0,1.03)
    +rect(172,163,122,140,white,38,4)+rect(200,168,63,23,orange,6,4)
    +arm('M281 231Q322 258 342 218')
    +at(231,116,helmet,-7)+at(231,263,guitar,-24)
    +arm('M175 206Q128 226 185 256')
    +at(197,258,rect(-19,-16,39,32,white,13,3.8)+path('M18-4H7M18 5H9'),20)
    +at(83,123,chat(code),-12,.86)+at(400,69,board,13,.87)
    +at(119,50,music,-14,.75)+at(422,279,music,12,1.1)
    +at(337,50,spark,0,1.25)+at(48,206,spark,0,1.35)+at(475,227,spark)+at(479,75,plus)+at(365,306,plus)
    +at(476,133,rays,41,.94));
}

export function libraryArt(){
  return catalogArt('shelf',358,162,
    disk(161,81,78,'#ffdec1',0)+disk(232,92,61,'url(#shelf-screen)',0)
    +at(172,79,path('M-92 60V-35Q-92-43-83-43H-36L-20-27H81Q91-27 91-19V60Z',orange,3)
      +at(-45,-2,notes,-14)+at(3,-15,board,3)+at(52,-4,file(code),15)
      +path('M-94 60L-104-1Q-105-9-98-9H-37L-23 3H95Q103 3 102 11L92 60Z',peach,3)
      +rect(-28,19,56,23,white,4)+path('M-15 30H15','none',3))
    +at(263,88,disk(0,0,23,white)+lens+at(0,0,tick,0,.85),-4,1.46)
    +path('M38 140H279M292 140H322M141 150H230')
    +at(44,72,spark)+at(298,42,spark)+at(72,21,plus)+at(321,82,plus));
}
