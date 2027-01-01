// Original UI walkthroughs: real GIF files, loaded once when useful to the reader.
const mounted=new WeakSet();
function mount(root){
 if(mounted.has(root))return;mounted.add(root);
 const animation=root.querySelector('.value-demo-animation');if(!animation)return;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)'),narrow=matchMedia('(max-width:600px)');
 let visible=false,started=false,finished=false,timer;
 function settle(){finished=true;root.dataset.ready='false';clearTimeout(timer);animation.removeAttribute('src');}
 function sync(){
  if(reduced.matches||document.hidden||!visible){if(started&&!finished)settle();return;}
  if(started||finished)return;
  started=true;animation.src=animation.dataset[narrow.matches?'mobile':'desktop'];
 }
 animation.addEventListener('load',()=>{if(finished)return;root.dataset.ready='true';timer=setTimeout(settle,7100);});
 animation.addEventListener('error',settle);
 narrow.addEventListener('change',()=>{if(started)settle();});
 reduced.addEventListener('change',sync);document.addEventListener('visibilitychange',sync);
 // Hovering or focusing the figure settles it on the full result, without controls.
 root.addEventListener('pointerenter',()=>{if(started)settle();});
 root.addEventListener('focusin',()=>{if(started)settle();});
 if('IntersectionObserver' in window){const observer=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;sync();},{threshold:.25});observer.observe(root);}else{visible=true;sync();}
}
function scan(){document.querySelectorAll('[data-value-demo]').forEach(mount);}
scan();new MutationObserver(scan).observe(document.documentElement,{childList:true,subtree:true});
