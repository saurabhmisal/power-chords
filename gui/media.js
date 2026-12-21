// Browser tools for speech, media, growth, career and spatial analysis.
const field = (key,label,value,extra={}) => ({key,label,value,...extra});
const area = (key,label,value,rows=4,extra={}) => field(key,label,value,{type:'textarea',rows,...extra});
const number = (key,label,value,min=0,max=1e7,step=1) => field(key,label,value,{type:'number',min,max,step});
const slider = (key,label,value,min,max) => field(key,label,value,{type:'range',min,max,step:1});
const select = (key,label,options) => field(key,label,options[0],{type:'select',options});
const check = (key,label,value=false) => field(key,label,value,{type:'checkbox'});
const test = (key,value,includes) => ({key,value,includes});
const lines = value => value.split(/\r?\n/).map(s=>s.trim()).filter(Boolean);
const words = value => value.trim().split(/\s+/).filter(Boolean);
const clock = s => [Math.floor(s/60),Math.floor(s%60)].map(n=>String(n).padStart(2,'0')).join(':');
const tags = (h,list) => list.map(t=>`<span class="mx-chip">${h.esc(t)}</span>`).join(' ');
const box = (h,sub,body) => `<div class="mx-sheet"><b>${h.esc(sub)}</b><div>${h.esc(body)}</div></div>`;

// Plain timestamp lines and the timestamp ranges used by SRT and WebVTT.
function parseCues(text){
  const source=lines(text), cues=[];
  for(let n=0;n<source.length;n++){
    const line=source[n];
    if(/^(WEBVTT|\d+$)/.test(line)) continue;
    const match=line.match(/^\[?(?:(\d{1,2}):)?(\d{1,3}):([0-5]\d(?:[.,]\d{1,3})?)\]?\s*(.*)$/);
    if(!match||match[1]&&+match[2]>=60) return [];
    const start=Number(match[1]||0)*3600+Number(match[2])*60+Number(match[3].replace(',','.'));
    let content=match[4];
    if(content.startsWith('-->')){
      content='';
      while(n+1<source.length&&!/^\d+$|^\[?\d+:/.test(source[n+1]))content+=(content?' ':'')+source[++n];
    }
    if(!content||start<(cues.at(-1)?.start??0))return [];
    cues.push({start,text:content});
  }
  return cues;
}
function cueList(cues,h) {
  return `<div class="mx-cues">${cues.map(c=>`<button type="button" data-at="${Number(c.start)}"><span>${clock(c.start)}</span>${h.esc(c.text)}</button>`).join('')}</div>`;
}
function player(video){
  const tag=video?'video':'audio';
  return `<section class="mx-player"><label>Local ${tag} for playback<input type="file" accept="${tag}/*"></label>
    <${tag} preload="metadata" controls playsinline hidden></${tag}><p role="status">Select a file to seek to a cue. Playback stays in this tab.</p></section>`;
}
function mountPlayer(root,video){
  const input=root.querySelector('.mx-player input'), media=root.querySelector('.mx-player :is(audio,video)');
  const status=root.querySelector('.mx-player [role=status]'), cues=[...root.querySelectorAll('[data-at]')];
  let url=media.getAttribute('src')||'';
  function clear(){
    media.pause();
    media.hidden=true;
    media.removeAttribute('src');
    media.load();
    if(url)URL.revokeObjectURL(url);
    url='';
  }
  input.onchange=()=>{
    const file=input.files[0];
    clear();
    if(!file)return;
    url=URL.createObjectURL(file);
    media.src=url;
    media.hidden=false;
    status.textContent='Loading media…';
  };
  media.onloadedmetadata=()=>{
    if(video&&media.duration>180){clear();status.textContent='Choose a clip up to three minutes.';return;}
    status.textContent='Ready. Select a timestamp to play from that cue.';
  };
  media.onerror=()=>{if(url)status.textContent='This browser cannot play the selected format.';};
  media.ontimeupdate=()=>{
    const active=cues.findLast(btn=>+btn.dataset.at<=media.currentTime);
    cues.forEach(btn=>btn.setAttribute('aria-current',String(btn===active)));
  };
  for(const btn of cues)btn.onclick=()=>{
    if(!url||!media.readyState){status.textContent='Choose a local file for playback first.';input.focus();return;}
    if(+btn.dataset.at>=media.duration){status.textContent='This cue falls outside the clip.';return;}
    media.currentTime=+btn.dataset.at;
    status.textContent='Playing from '+clock(media.currentTime);
    media.play().catch(()=>{status.textContent='Press play on the media controls.';});
  };
  return clear;
}
// Input edits replace the preview. Reattach the original media element when
// filtering captions, then bind the new list of cue buttons to that element.
const mountedPlayers=new WeakMap();
function editablePlayer(root,v,video){
  const existing=mountedPlayers.get(v);
  if(existing)root.querySelector('.mx-player').replaceWith(existing.panel);
  const token={panel:root.querySelector('.mx-player')};
  const cleanup=mountPlayer(root,video);
  mountedPlayers.set(v,token);
  return ()=>queueMicrotask(()=>{
    if(mountedPlayers.get(v)===token){cleanup();mountedPlayers.delete(v);}
  });
}
function transcript(video){
  return {
    title:video?'Clip notebook':'Transcript review',
    action:video?'Index captions':'Review transcript',
    help:video?'Paste timed captions from a clip up to three minutes. Search this note and check the wording against the clip.':'Review timed text here. For a fresh English transcript, attach audio to the private run.',
    fields:[
      field('title',video?'Clip title':'Session',video?'Tomato toast':'Club planning'),
      area('captions','Timed lines or SRT / VTT cues',video?'00:00 Chop the tomatoes.\n00:08 Toast the bread.\n00:14 Finish with fresh herbs.':'00:00 Ari · Saturday works for us.\n00:04 Maya · I’ll book the hall by Friday.\n00:09 Ari · Let’s meet at noon.',5,{optional:!video}),
      field('query','Find a phrase','',{optional:true}),
      area('notes',video?'Takeaways':'Decisions and follow-ups','',2,{optional:true})
    ],
    validate(v){
      if(!v.captions.trim()&&!video)return;
      const cues=parseCues(v.captions);
      if(!cues.length)return 'Use one ordered mm:ss line per cue, or paste timed SRT or VTT captions.';
      if(video&&cues.at(-1).start>=180)return 'Use cues within the first three minutes.';
    },
    render(v,h){
      const cues=parseCues(v.captions), matches=cues.filter(c=>c.text.toLowerCase().includes(v.query.trim().toLowerCase()));
      return h.metric(v.title,matches.length+' of '+cues.length+' cues')+player(video)+cueList(matches,h)+
        (!matches.length?h.note(cues.length?'No matching cues. Clear the phrase to see every line.':'Add timed lines or use the private run for transcription.'):'')+
        (v.notes.trim()?box(h,video?'Takeaways':'Follow-ups',v.notes):'');
    },
    mount:(root,v)=>editablePlayer(root,v,video),
    fromJob(job){
      const cues=job.computed?.transcribe?.segments;
      if(!Array.isArray(cues)||!cues.length)return;
      const captions=cues.map(c=>clock(c.start)+'.'+String(Math.floor(c.start*1000)%1000).padStart(3,'0')+' '+c.text.trim().replace(/\s+/g,' ')).join('\n');
      return {captions,query:'',title:'Transcript',notes:''};
    },
    result(root,job,h){
      const cues=job.computed?.transcribe?.segments;
      if(!Array.isArray(cues)||!cues.length)return;
      root.innerHTML=h.note('Check the recognized speech against the original recording.')+player(false)+cueList(cues,h);
      return mountPlayer(root,false);
    },
    test:test('query',video?'herbs':'Friday','1 of 3 cues')
  };
}
function voicePreview(root,v){
  const [speak,stop]=root.querySelectorAll('.mx-speech button'), status=root.querySelector('.mx-speech [role=status]');
  const synth=globalThis.speechSynthesis;
  let utterance;
  function available(){
    const voices=synth?.getVoices().filter(voice=>voice.localService===true)||[];
    speak.disabled=!voices.length;
    status.textContent=voices.length?'Local preview only. The private renderer uses its system voice.':'No offline voice available in this browser.';
    return voices;
  }
  available();
  synth?.addEventListener('voiceschanged',available);
  const cancel=()=>{if(utterance){synth.cancel();utterance=null;}};
  speak.onclick=()=>{
    const voices=available();
    if(!voices.length)return;
    cancel();
    const line=new SpeechSynthesisUtterance(v.text);
    line.voice=voices.find(voice=>voice.lang.startsWith('en'))||voices[0];
    line.lang=line.voice.lang;
    line.rate=v.pace/170;
    utterance=line;
    line.onerror=()=>{if(utterance===line)status.textContent='Offline preview unavailable.';};
    line.onend=()=>{if(utterance===line)utterance=null;};
    synth.speak(line);
  };
  stop.onclick=cancel;
  return ()=>{cancel();synth?.removeEventListener('voiceschanged',available);};
}

// Each source starts at the same point on the AudioContext clock. Seeking
// recreates the sources but keeps their gains and the original encoded files.
function mixerHTML(returned=false){
  return `<section class="mx-mixer">
    ${returned?'<button type="button" data-load>Load separated stems</button>':'<label>Load local stems<input type="file" accept="audio/*" multiple></label>'}
    <p role="status">${returned?'Listen together or isolate a part.':'Choose up to eight aligned audio files, each up to two minutes.'}</p>
    <div data-mix hidden>
      <div class="mx-transport"><button type="button" data-play>Play</button>
        <input aria-label="Seek through all tracks" type="range" min="0" step=".01" value="0">
        <output></output></div>
      <div data-tracks></div>
    </div>
  </section>`;
}
function peaks(buffer){
  const samples=buffer.getChannelData(0);
  const marks=[];
  for(let i=0;i<140;i++){
    const start=Math.floor(i*samples.length/140), end=Math.floor((i+1)*samples.length/140);
    let peak=0;
    for(let j=start;j<end;j++)peak=Math.max(peak,Math.abs(samples[j]));
    const y=Math.max(.5,Math.min(20,peak*24));
    marks.push('M'+(i*3+1)+' '+(20-y)+'v'+2*y);
  }
  return `<svg viewBox="0 0 420 40" aria-hidden="true" preserveAspectRatio="none"><path d="${marks.join('')}" stroke="currentColor" stroke-width="2"/></svg>`;
}
function mountMixer(root,h,artifacts){
  const panel=root.querySelector('.mx-mixer'), get=q=>panel.querySelector(q);
  const control=get('[data-load], input[type=file]'), play=get('[data-play]'), seek=get('input[type=range]');
  const status=get('[role=status]'), readout=get('output'), tracks=get('[data-tracks]');
  let context, list=[], duration=0, offset=0, epoch=0, playing=false, frame, disposed=false;
  const aborter=new AbortController();
  function paint(){
    readout.textContent=clock(offset)+' / '+clock(duration);
    seek.value=offset;
    tracks.style.setProperty('--playhead',100*offset/duration+'%');
  }
  function pause(){
    if(playing)offset=Math.min(duration,Math.max(0,context.currentTime-epoch));
    playing=false;
    cancelAnimationFrame(frame);
    play.textContent='Play';
    for(const t of list){t.source?.stop();t.source?.disconnect();t.source=null;}
    if(duration)paint();
  }
  function tick(){
    offset=Math.max(0,context.currentTime-epoch);
    if(offset>=duration){pause();offset=0;paint();return;}
    paint();
    frame=requestAnimationFrame(tick);
  }
  function start(){
    if(disposed||!duration||playing)return;
    if(offset>=duration)offset=0;
    const now=context.currentTime+.025;
    epoch=now-offset;
    for(const track of list){
      if(track.buffer.duration<=offset)continue;
      const source=context.createBufferSource();
      source.buffer=track.buffer;
      source.connect(track.gain);
      source.start(now,offset);
      track.source=source;
    }
    playing=true;
    play.textContent='Pause';
    tick();
  }
  play.onclick=async()=>{
    if(playing){pause();return;}
    try{await context.resume();start();}
    catch{status.textContent='Playback unavailable. Check audio permissions.';}
  };
  seek.oninput=()=>{
    const resume=playing,target=Number(seek.value);
    pause();
    offset=target;
    paint();
    if(resume)start();
  };
  function gains(){
    const solo=list.some(t=>t.solo);
    for(const t of list){
      const on=!t.mute&&(!solo||t.solo);
      t.gain.gain.setTargetAtTime(on?t.level:0,context.currentTime,.007);
      t.card.classList.toggle('mx-muted',!on);
      for(const key of ['solo','mute'])t.card.querySelector('[data-'+key+']').setAttribute('aria-pressed',String(t[key]));
    }
  }
  function draw(track){
    const card=document.createElement('div');
    track.card=card;
    card.className='mx-track';
    card.innerHTML=`<div class="mx-track-name"><b>${h.esc(track.name)}</b><a download="${h.esc(track.name)}" href="${h.esc(track.url)}">Original ↓</a></div>
      <div class="mx-wave"><div style="width:${track.buffer.duration/duration*100}%">${peaks(track.buffer)}</div></div>
      <div class="mx-switches"><button type="button" data-solo>Solo</button><button type="button" data-mute>Mute</button>
      <input type="range" min="0" max="100" step="1" value="80" aria-label="Level of ${h.esc(track.name)}"><output>80%</output></div>`;
    for(const key of ['solo','mute']){
      const btn=card.querySelector('[data-'+key+']');
      btn.setAttribute('aria-label',btn.textContent+' '+track.name);
      btn.onclick=()=>{track[key]=!track[key];if(track[key])track[key==='solo'?'mute':'solo']=false;gains();};
    }
    card.querySelector('input').oninput=e=>{
      track.level=+e.target.value/100;
      card.querySelector('output').textContent=e.target.value+'%';
      gains();
    };
    tracks.append(card);
  }
  function release(){
    pause();
    for(const t of list){t.gain.disconnect();URL.revokeObjectURL(t.url);}
    list=[];
    tracks.replaceChildren();
    duration=offset=0;
    get('[data-mix]').hidden=true;
  }
  async function load(example=false){
    const files=example?exampleTracks():artifacts||Array.from(control.files);
    if(!files.length)return;
    if(files.length>8||files.some(f=>f.size>32_000_000)){
      status.textContent='Choose up to eight tracks of at most 32 MB each.';return;
    }
    control.disabled=true;
    release();
    try{
      context??=new AudioContext();
      for(const file of files){
        status.textContent='Decoding track '+(list.length+1)+' of '+files.length+'…';
        let blob=file;
        if(artifacts){
          const response=await fetch(file.url,{mode:'same-origin',redirect:'error',signal:aborter.signal});
          if(!response.ok)throw Error();
          blob=await response.blob();
        }
        if(disposed)return;
        const buffer=await context.decodeAudioData(await blob.arrayBuffer());
        if(disposed)return;
        if(!buffer.length||buffer.duration>120.1||buffer.numberOfChannels>2)throw Error();
        const gain=context.createGain();
        gain.gain.value=.8;
        gain.connect(context.destination);
        list.push({buffer,gain,level:.8,mute:false,solo:false,name:file.name,url:URL.createObjectURL(blob)});
        duration=Math.max(duration,buffer.duration);
      }
      seek.max=duration;
      list.forEach(draw);
      gains();paint();
      status.textContent=example?'Synthesized example · 3 tracks · 6 seconds':list.length+' tracks ready. Level changes affect playback only.';
      get('[data-mix]').hidden=false;
    }catch{
      if(disposed)return;
      release();
      status.textContent='Could not decode these tracks. Use mono or stereo audio up to two minutes per file.';
    }finally{control.disabled=false;if(!artifacts)control.value='';}
  }
  if(artifacts)control.onclick=()=>load();
  else {
    control.onchange=()=>load();
    load(true);
  }
  return ()=>{disposed=true;aborter.abort();release();context?.close();};
}
function stemResult(root,job,h){
  if(!/^[a-f0-9-]+$/.test(job.id))return;
  const files=(job.files||[]).filter(f=>/^[A-Za-z0-9_-]+\.wav$/i.test(f.name)&&
    f.url==='/api/runtime/jobs/'+job.id+'/files/'+f.name);
  if(!files.length)return;
  root.innerHTML=mixerHTML(true);
  return mountMixer(root,h,files);
}

// The shell redraws on each edit. Keep an existing mixer alive during the
// synchronous redraw, but release it on reset or navigation.
const mixers=new WeakMap();
function sessionMixer(root,v,h){
  const existing=mixers.get(v);
  if(existing)root.querySelector('.mx-mixer').replaceWith(existing.panel);
  const token={panel:root.querySelector('.mx-mixer'),dispose:existing?.dispose||mountMixer(root,h)};
  mixers.set(v,token);
  return ()=>queueMicrotask(()=>{
    if(mixers.get(v)===token){token.dispose();mixers.delete(v);}
  });
}
function playable(name,tag){
  return (root,job)=>{
    if(!/^[a-f0-9-]+$/.test(job.id))return;
    const file=job.files?.find(f=>f.name===name&&f.url==='/api/runtime/jobs/'+job.id+'/files/'+name);
    if(!file)return;
    const element=document.createElement(tag);
    element.controls=true;
    element.preload='none';
    element.style.width='100%';
    element.src=file.url;
    root.append(element);
    return ()=>{element.pause();element.removeAttribute('src');element.load();};
  };
}
const media={
 '39':transcript(false),
 '40':{
   title:'Narration booth',action:'Time narration',
   help:'Plan a reading in the browser. The private run creates a WAV at 170 words per minute.',
   fields:[area('text','Script','Mira paused, then followed the tiny light home. The lantern was waiting on the porch.',5),
     slider('pace','Rehearsal speed in words per minute',170,90,240)],
   validate:v=>v.text.trim().length>6000?'Keep the script within 6,000 characters.':'',
   inputs:v=>({text:v.text.trim()}),
   render(v,h){
     const count=words(v.text).length;
     return h.metric('Estimated reading time',clock(Math.ceil(60*count/v.pace)))+
       h.rows([['Words',count],['Pace',v.pace+' wpm'],['System WAV estimate',clock(Math.ceil(60*count/170))]])+
       box(h,'Read aloud',v.text)+
       '<div class="mx-speech"><button type="button" disabled>Play preview</button> <button type="button">Stop</button><p role="status"></p></div>';
   },result:playable('narration.wav','audio'),mount:voicePreview,test:test('pace',120,'120 wpm')
 },
 '41':{
   title:'Stem mixer',action:'Prepare session',
   help:'Use the private run with one mix for separation. Use the mixer below for existing stems. Playback levels leave original files unchanged.',
   fields:[field('session','Session name','Rehearsal'),field('focus','Listening notes','Check the vocal level in the chorus.',{optional:true})],
   render:(v,h)=>box(h,v.session,v.focus||'Listen to each part on its own.')+mixerHTML(),
   mount:sessionMixer,result:stemResult,test:test('session','Bridge take','Bridge take')
 },
 '42':{
   title:'Storyboard timeline',action:'Time scenes',help:'Enter two to six captions, one per line. The private renderer uses the same duration for every scene.',
   fields:[area('scenes','Scene captions','Chop tomatoes and mix with herbs.\nToast the bread.\nPlate and serve.',5),slider('seconds','Seconds per scene',3,1,8)],
   validate(v){const n=lines(v.scenes).length;return n<2||n>6?'Enter two to six scenes.':'';},
   inputs:v=>({seconds_per_scene:v.seconds,scenes:lines(v.scenes).map((text,i)=>({title:'Scene '+(i+1),text}))}),
   render(v,h){
     const clips=lines(v.scenes);
     return h.metric('Planned runtime',clock(clips.length*v.seconds))+
       `<div class="mx-film">${clips.map((caption,i)=>`<div><b>${clock(i*v.seconds)} → ${clock((i+1)*v.seconds)}</b>
         <p>${h.esc(caption)}</p><small>${words(caption).length} words · ${words(caption).length>3*v.seconds?'Brisk read':'Room to read'}</small></div>`).join('')}</div>`+
       h.note('Timing guide assumes three words per second. The rendered video may adapt the script.');
   },result:playable('explainer.mp4','video'),
   fromJob(job){
     const video=job.computed?.video;
     if(!video?.scenes?.length)return;
     return {scenes:video.scenes.map(s=>String(s.text).replace(/\s+/g,' ')).join('\n'),seconds:video.duration_seconds/video.scenes.length};
   },
   test:test('seconds',5,'00:15')
 }
};

const channels=['Email','WhatsApp','Landing page'];
const splitTerms=text=>[...new Set(text.split(/[,\n]/).map(s=>s.trim().toLowerCase()).filter(Boolean))];
const asRows=text=>lines(text).map(line=>line.split('|').map(s=>s.trim()));
function countdown(root,v){
  const readout=root.querySelector('.mx-clock output'),button=root.querySelector('.mx-clock button');
  let left=v.seconds,expires,timer;
  const stop=()=>{clearInterval(timer);timer=null;button.textContent=left?'Resume':'Retry';};
  function tick(){
    left=Math.max(0,Math.ceil((expires-performance.now())/1000));
    readout.textContent=clock(left);
    if(!left)stop();
  }
  button.onclick=()=>{
    if(timer){tick();stop();return;}
    if(!left)left=v.seconds;
    expires=performance.now()+left*1000;
    timer=setInterval(tick,200);
    tick();button.textContent='Pause';
  };
  root.querySelector('.mx-clock [data-reset-clock]').onclick=()=>{
    stop();left=v.seconds;button.textContent='Start';readout.textContent=clock(left);
  };
  return ()=>clearInterval(timer);
}
const outreach={
 '43':{
   title:'Search snippet editor',action:'Check snippet',
   help:'Edit the preview here. Only a private audit reads the public URL. Search engines may show different text.',
   fields:[field('url','Public page URL','https://example.org/trails/meadow-loop'),
     field('keyword','Target phrase','Meadow Loop'),field('headline','Page title','Meadow Loop | Orchard walks'),
     area('description','Description','Follow the 2 km Meadow Loop through the orchard. Start at the trailhead by the station.',3)],
   validate(v){try{const url=new URL(v.url);if(url.protocol==='https:'&&!url.username&&!url.password)return;}catch{}return 'Use a public HTTPS URL without credentials.';},
   inputs:v=>({urls:[v.url.trim()]}),
   render(v,h){
     const url=new URL(v.url),phrase=v.keyword.trim().toLowerCase();
     return `<div class="mx-sheet mx-snippet"><small>${h.esc(url.hostname+url.pathname)}</small><div>${h.esc(v.headline)}</div>${h.esc(v.description)}</div>`+
       h.table(['Field','Characters','Exact phrase'],[['Title',v.headline],['Description',v.description]].map(([k,s])=>[k,Array.from(s).length,s.toLowerCase().includes(phrase)?'Present':'Missing']))+
       h.note('The phrase check ignores case. Length alone cannot predict ranking or truncation.');
   },test:test('keyword','Cedar trail','Missing')
 },
 '44':{
   title:'Launch calendar',action:'Build calendar',help:'Schedule channel milestones relative to the launch date. Mark unresolved dependencies before sharing.',
   fields:[field('date','Launch day (YYYY-MM-DD)','2027-01-18'),field('audience','Audience','City commuters'),
     area('plan','Days from launch | task | owner','-7 | Rider guide | Design\n-2 | Station signs | Field team\n0 | Launch email | Marketing\n3 | Review signups | Analytics',5),
     check('ready','All launch dependencies cleared')],
   validate(v){
     const date=new Date(v.date+'T00:00:00Z');
     if(!/^(?:19|20)\d\d-\d\d-\d\d$/.test(v.date)||!Number.isFinite(+date)||date.toISOString().slice(0,10)!==v.date)return 'Use a valid date from 1900 through 2099.';
     if(asRows(v.plan).some(r=>r.length!==3||!r.every(Boolean)||!/^[-+]?\d{1,3}$/.test(r[0])))return 'Each milestone needs an integer day offset, task and owner separated by |.';
   },
   render(v,h){
     const start=Date.parse(v.date+'T00:00:00Z');
     return h.metric(v.audience,v.ready?'Ready for review':'Hold launch')+
       '<div class="mx-plan">'+asRows(v.plan).sort((a,b)=>a[0]-b[0]).map(([days,task,owner])=>
         `<div><time>${new Date(start+days*86400000).toISOString().slice(0,10)}</time><b>${h.esc(task)}</b><span>${h.esc(owner)}</span></div>`).join('')+'</div>'+
       h.note('Planning dates only. No messages or events scheduled.');
   },test:test('ready',true,'Ready for review')
 },
 '45':{
   title:'Campaign drafts',action:'Format draft',help:'Check one offer across channels. Edit the wording before using it.',
   fields:[select('channel','Channel',channels),field('title','Headline','Fresh bouquets today'),
    area('offer','Offer','Order by 2 pm for same-day delivery.',2),field('action','Call to action','Choose your bouquet'),field('sign','Sender','Meadow Flowers')],
   render(v,h){
     const draft=v.channel==='Email'?['Subject · '+v.title,v.offer,v.action,v.sign].join('\n\n'):
       v.channel==='WhatsApp'?v.title+'\n'+v.offer+' '+v.action+'\n'+v.sign:[v.sign,v.title,v.offer,'[ '+v.action+' ]'].join('\n\n');
     return '<div class="mx-tabs">'+channels.map(c=>h.button(c,'channel',c,v.channel===c)).join('')+'</div>'+
       box(h,v.channel+' draft',draft)+h.rows([['Words',words(draft).length],['Characters',Array.from(draft).length]])+h.note('Draft only. Nothing has been sent.');
   },test:test('channel','WhatsApp','WhatsApp draft')
 },
 '46':{
   title:'Growth experiment planner',action:'Estimate effect',help:'Compare a proposed change with the observed funnel. Keep the estimated lift separate from results.',
   fields:[number('start','Seller drafts',90,1),number('middle','Photos added',42),number('end','Published',39),
     field('variant','Proposed change','Show a photo checklist before upload'),slider('lift','Target increase in photo completion (percentage points)',10,0,50),
     field('guard','Guardrail','No increase in rejected listings')],
   validate:v=>v.end>v.middle||v.middle>v.start?'Counts must stay level or fall at each stage.':'',
   render(v,h){
     const rate=v.middle/v.start, improved=Math.min(1,rate+v.lift/100), projected=v.middle?Math.round(v.start*improved*v.end/v.middle):null;
     return h.metric('Projected publications',projected??'Need a downstream rate')+h.bars([['Drafts',v.start],['Photos',v.middle],['Published',v.end]])+
       h.rows([['Current photo rate',(rate*100).toFixed(1)+'%'],['Target rate',(improved*100).toFixed(1)+'%'],['Projected change',projected===null?'Unknown':'+'+(projected-v.end)]])+
       box(h,'Variant',v.variant)+box(h,'Guardrail',v.guard)+h.note('Projection assumes the same publication rate after adding a photo. Verify with a controlled test.');
   },test:test('lift',0,'+0')
 },
 '47':{
   title:'Opportunity shortlist',action:'Compare evidence',
   help:'Match comma-separated requirements to skill labels backed by your work. Missing evidence is a review item.',
   fields:[area('skills','Skills with evidence','Research, prototyping, accessibility, design systems',3),
     area('roles','Role | requirements','Product designer | prototyping, accessibility, research\nDesign lead | mentoring, design systems, research\nUX researcher | research, statistics',5),
     check('exact','Only show complete matches')],
   validate(v){
     if(!splitTerms(v.skills).length||asRows(v.roles).some(r=>r.length!==2||!r[0]||!splitTerms(r[1]).length))return 'Enter skills and at least one role with comma-separated requirements.';
   },
   render(v,h){
     const skills=new Set(splitTerms(v.skills));
     const roles=asRows(v.roles).map(([name,r])=>{
       const needs=splitTerms(r),match=needs.filter(t=>skills.has(t)),gaps=needs.filter(t=>!skills.has(t));
       return {name,match,gaps,ratio:match.length/needs.length};
     }).filter(r=>!v.exact||!r.gaps.length).sort((a,b)=>b.ratio-a.ratio);
     return h.metric('Roles shown',roles.length+' of '+asRows(v.roles).length)+roles.map(({name,match,gaps})=>
       `<div class="mx-sheet"><b>${h.esc(name)}</b><div>${tags(h,match)}</div>${h.note(gaps.length?'Check evidence for '+gaps.join(', '):'All listed labels match.')}</div>`).join('')+
       h.note('Exact label matching only. This list does not verify vacancies or predict hiring outcomes.');
   },test:test('exact',true,'1 of 3')
 },
 '48':{
   title:'Interview rehearsal',action:'Time response',help:'Structure one example, then rehearse aloud with the countdown. No microphone needed.',
   fields:[field('situation','Situation','Customers waited for intake at reception.'),
     field('task','Task','Reduce the wait.'),area('action','Action','I simplified the intake form and led a team vote on the change.',3),
     field('result','Result','The wait fell by five minutes.'),slider('seconds','Answer length in seconds',90,30,180)],
   render(v,h){
     const sections=['situation','task','action','result'], count=sections.reduce((sum,k)=>sum+words(v[k]).length,0);
     return `<div class="mx-clock"><output>${clock(v.seconds)}</output><button type="button">Start</button><button type="button" data-reset-clock>Reset</button></div>`+
       h.note(count+' words · about '+Math.ceil(count*60/130)+' seconds at 130 words per minute.')+
       '<div class="mx-star">'+sections.map(k=>`<div><b>${k[0].toUpperCase()}</b><span>${h.esc(v[k])}</span></div>`).join('')+'</div>';
   },mount:countdown,test:test('seconds',60,'01:00')
 }
};

// Points use latitude first in the worksheet and longitude first in GeoJSON.
const sites='North | 18.530 | 73.862 | 6\nWest | 18.515 | 73.841 | 3\nEast | 18.521 | 73.881 | 4';
const validPoint=(lat,lon)=>Number.isFinite(lat)&&Math.abs(lat)<=90&&Number.isFinite(lon)&&Math.abs(lon)<=180;
function validatePoints(v){
  const data=asRows(v.sites);
  if(data.length>60)return 'Use up to 60 sites for this map.';
  if(data.some(r=>r.length!==4||!r.every(Boolean)||!validPoint(+r[1],+r[2])||!/^\d{1,7}$/.test(r[3])))return 'Each line needs a name, latitude, longitude and nonnegative whole count separated by |.';
}
const points=v=>asRows(v.sites).map(([name,lat,lon,n])=>({name,lat:+lat,lon:+lon,count:+n}));
function distance(a,b){
  const rad=Math.PI/180;
  const s=Math.sin((a.lat-b.lat)*rad/2)**2+Math.cos(a.lat*rad)*Math.cos(b.lat*rad)*Math.sin((a.lon-b.lon)*rad/2)**2;
  return 12742*Math.asin(Math.sqrt(Math.min(1,s)));
}
function mapSVG(data,h,{links=[],highlight=()=>false,scale=false}={}){
  const x=data.map(p=>p.lon),y=data.map(p=>p.lat),west=Math.min(...x),south=Math.min(...y);
  const dx=Math.max(...x)-west,dy=Math.max(...y)-south;
  const factor=Math.max(.001,Math.cos((south+dy/2)*Math.PI/180));
  const zoom=Math.min(318/Math.max(1e-8,dx*factor),158/Math.max(1e-8,dy));
  const px=p=>180+(p.lon-west-dx/2)*zoom*factor, py=p=>100-(p.lat-south-dy/2)*zoom;
  const max=Math.max(1,...data.map(p=>p.count||0));
  return `<svg role="img" aria-label="Local coordinate plot with north up" class="mx-map" viewBox="0 0 360 200">
    ${links.map(([a,b])=>`<line x1="${px(a)}" y1="${py(a)}" x2="${px(b)}" y2="${py(b)}" stroke="currentColor" stroke-width="3"/>`).join('')}
    ${data.map((p,i)=>`<g transform="translate(${px(p)} ${py(p)})"><title>${h.esc(p.name)}</title>
      <circle r="${scale?4+12*Math.sqrt(p.count/max):links.length?5:10}" fill="${highlight(p)?'var(--orange)':'var(--paper)'}" stroke="currentColor" stroke-width="1.7"/>
      ${links.length?'':`<text y="4" text-anchor="middle" font-size="11" font-weight="700">${i+1}</text>`}</g>`).join('')}
    <text x="335" y="15" font-size="11">N↑</text></svg>`;
}
function roads(v){
  let geo;
  try{geo=JSON.parse(v.geo);}catch{return null;}
  if(geo?.type!=='FeatureCollection'||!Array.isArray(geo.features)||!geo.features.length)return null;
  const nodes=new Map(),links=[],features=[];
  for(const feature of geo.features){
    const line=feature?.geometry;
    if(feature?.type!=='Feature'||line?.type!=='LineString'||!Array.isArray(line.coordinates)||line.coordinates.length<2)return null;
    let last;
    for(const pair of line.coordinates){
      if(!Array.isArray(pair)||pair.length!==2||!validPoint(pair[1],pair[0]))return null;
      const [lon,lat]=pair,key=pair.join(',');
      if(!nodes.has(key))nodes.set(key,{name:key,lat,lon,count:0});
      const node=nodes.get(key);
      if(node===last)return null;
      if(last){links.push([last,node]);last.count++;node.count++;}
      last=node;
    }
    features.push({type:'Feature',geometry:{type:'LineString',coordinates:line.coordinates},properties:{name:String(feature.properties?.name||'Road')}});
  }
  return {nodes:[...nodes.values()],links,geojson:{type:'FeatureCollection',features}};
}
const sampleRoads='{"type":"FeatureCollection","features":[\n{"type":"Feature","geometry":{"type":"LineString","coordinates":[[73.84,18.51],[73.86,18.52],[73.88,18.51]]}},\n{"type":"Feature","geometry":{"type":"LineString","coordinates":[[73.86,18.52],[73.87,18.54]]}}]}';
const locationTools={
 '49':{
   title:'Site finder',action:'Rank nearby sites',help:'Rank locations by straight-line distance from an origin. The fourth column is the number of spaces available in your data.',
   fields:[area('sites','Site | latitude | longitude | spaces',sites,4),number('lat','Origin latitude',18.52,-90,90,'any'),number('lon','Origin longitude',73.856,-180,180,'any'),number('need','Minimum spaces',2)],
   validate:validatePoints,inputs:v=>({rows:points(v).map(p=>({...p,spaces:p.count}))}),
   render(v,h){
     const shortlist=points(v).filter(p=>p.count>=v.need).sort((a,b)=>distance(a,v)-distance(b,v));
     const origin={lat:v.lat,lon:v.lon,name:'Origin'};
     return h.metric('Nearest eligible site',shortlist[0]?.name||'No eligible site')+
       mapSVG([origin,...shortlist],h,{highlight:p=>p===origin})+
       h.table(['Point','Distance','Spaces'],[['1 · Origin','0 km','—'],...shortlist.map((p,i)=>[(i+2)+' · '+p.name,distance(p,v).toFixed(2)+' km',p.count])])+
       h.note('Straight-line estimates only. Verify routes and availability separately.');
   },test:test('need',7,'No eligible site')
 },
 '50':{
   title:'Road network inspector',action:'Trace streets',help:'Paste a GeoJSON FeatureCollection of road lines. Only shared vertices form connections.',
   fields:[area('geo','LineString GeoJSON',sampleRoads,8),select('mode','Highlight',['Junctions','Dead ends','Through points'])],
   validate:v=>roads(v)?'':'Enter two or more distinct adjacent [longitude, latitude] pairs per LineString.',
   inputs:v=>({geojson:roads(v).geojson}),
   render(v,h){
     const {nodes,links}=roads(v),highlight=p=>v.mode==='Junctions'?p.count>2:v.mode==='Dead ends'?p.count===1:p.count===2;
     const selected=nodes.filter(highlight);
     return h.metric(v.mode,selected.length+' highlighted')+mapSVG(nodes,h,{links,highlight})+
       h.rows([['Nodes',nodes.length],['Links',links.length],['Length across all links',links.reduce((n,[a,b])=>n+distance(a,b),0).toFixed(2)+' km']])+
       (selected.length?h.table(['Longitude, latitude','Connections'],selected.map(p=>[p.name,p.count])):'')+h.note('Each supplied segment counts once, including duplicated segments.');
   },test:test('mode','Dead ends','3 highlighted')
 },
 '51':{
   title:'Point layer map',action:'Plot sites',help:'Plot local observations in geographic coordinates. Change the count threshold to isolate a layer.',
   fields:[field('label','Count label','Parks'),area('sites','Area | latitude | longitude | count',sites),number('cut','Highlight counts of at least',4),check('scale','Size markers by count',true)],
   validate:validatePoints,inputs:v=>({rows:points(v)}),
   render(v,h){
     const data=points(v),highlight=p=>p.count>=v.cut;
     return h.metric(v.label,data.filter(highlight).length+' of '+data.length+' highlighted')+mapSVG(data,h,{scale:v.scale,highlight})+
       h.table(['Area',v.label,'Coordinates'],data.map((p,i)=>[(i+1)+' · '+p.name,p.count,p.lat+', '+p.lon]))+
       h.note('EPSG:4326 · North up. Approximate local plot. Nearby markers can overlap. Use the table for exact values.');
   },test:test('cut',6,'1 of 3 highlighted')
 },
 '52':{
   title:'Field issue triage',action:'Group observations',help:'Group anonymous observations by location. Keep each site on one line and avoid precise addresses.',
   fields:[area('records','Site | issue | count | follow-up','North | Missed entrance | 6 | Walk the approach\nEast | Broken tap | 2 | Inspect fixture\nWest | Sign faces away | 4 | Check sightlines',5),number('threshold','Flag counts at or above',4,1)],
   validate:v=>asRows(v.records).some(r=>r.length!==4||!r.every(Boolean)||!/^\d{1,7}$/.test(r[2]))?'Enter a site, issue, whole count and follow-up separated by |.':'',
   inputs:v=>({rows:asRows(v.records).map(([site,issue,count,follow_up])=>({site,issue,count:+count,follow_up}))}),
   render(v,h){
     const records=asRows(v.records).sort((a,b)=>b[2]-a[2]);
     const counts=new Map();
     for(const [site,,n] of records)counts.set(site,(counts.get(site)||0)+Number(n));
     return h.metric('Sites at threshold',[...counts.values()].filter(n=>n>=v.threshold).length+' flagged')+
       h.bars([...counts].sort((a,b)=>b[1]-a[1]))+
       h.table(['Site','Issue','Follow-up'],records.map(([site,issue,n,action])=>[site+(counts.get(site)>=v.threshold?' · Flag':''),issue+' ('+n+')',action]))+
       h.note('Counts can include repeat observations. Without visitor totals, they cannot establish issue rates.');
   },test:test('threshold',5,'1 flagged')
 }
};

const editorial={
 title:'Editorial comparison',action:'Compare drafts',
 help:'Compare a revision with the original. Review highlighted phrases in context and verify names, tone and uncertainty by hand.',
 fields:[area('original','Original','It is important to note that the pilot may cover 12 stores in June.',4),
   area('revision','Revision','The pilot may cover 12 stores in June.',4)],
 render(v,h){
   const tokens=text=>[...text.matchAll(/“[^”]*”|"[^"]*"|\b\d+(?:[.,]\d+)*%?|\b(?:may|might|could|possibly|estimated|approximately|likely|unlikely|not|never)\b/gi)].map(m=>m[0]);
   const before=tokens(v.original),after=tokens(v.revision);
   const kept=before.length===after.length&&before.every((s,i)=>s===after[i]);
   const flags=v.revision.match(/\b(?:it is important to note that|in today's fast-paced world|delve into|at the end of the day|in conclusion|game[- ]changer)\b/gi)||[];
   return h.metric('Numbers, quotes and selected qualifiers',kept?'Tracked text matches':'Review changes')+
     h.table(['Version','Words','Tracked text'],[['Before',words(v.original).length,before.join(' · ')||'—'],['After',words(v.revision).length,after.join(' · ')||'—']])+
     box(h,'Revision',v.revision)+(flags.length?tags(h,flags):h.note('No phrases from the short review list found.'))+
     h.note('The check compares selected phrases in order. It cannot confirm that meaning or attribution stayed intact.');
 },test:test('revision','The pilot will cover 18 stores in June.','Review changes')
};
export default {...media,...outreach,...locationTools,'reel-to-knowledge':transcript(true),'no-ai-slop':editorial};


// Original six-second, mono PCM examples. Keep their WAV bytes available so the
// same loading, playback and download paths are exercised as for a local take.
function exampleTracks(){
  const rate=22050,length=rate*6;
  const notes=[220,261.63,329.63,392,329.63,440,392,329.63,293.66,261.63,246.94,220];
  const tau=2*Math.PI;
  return ['Keys','Bass','Kick'].map((name,layer)=>{
    const view=new DataView(new ArrayBuffer(44+2*length));
    const write=(i,s)=>[...s].forEach((c,j)=>view.setUint8(i+j,c.charCodeAt(0)));
    const word=(i,v)=>view.setUint16(i,v,true),long=(i,v)=>view.setUint32(i,v,true);
    write(0,'RIFF');long(4,36+2*length);write(8,'WAVEfmt ');long(16,16);
    word(20,1);word(22,1);long(24,rate);long(28,2*rate);word(32,2);word(34,16);
    write(36,'data');long(40,2*length);
    for(let i=0;i<length;i++){
      const time=i/rate,part=Math.floor(2*time),beat=time%(.5+layer*.5);
      const phase=tau*beat*(layer===0?notes[part]:layer===1?notes[part-part%2]/2:48+50*Math.exp(-beat*18));
      const envelope=Math.min(1,beat*150)*Math.exp(-beat*[6,4,12][layer]);
      const value=envelope*(Math.sin(phase)+.18*Math.sin(2*phase));
      view.setInt16(44+2*i,Math.round(value*8400),true);
    }
    return new File([view.buffer],name+'.wav',{type:'audio/wav'});
  });
}

