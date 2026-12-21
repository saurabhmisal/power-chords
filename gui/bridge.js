// Embedded read-only view. Never forward drafts, file contents or agent briefs.
if(window.parent!==window){
 const initId='power-chords-ui';
 const send=body=>window.parent.postMessage({jsonrpc:'2.0',...body},'*');
 let ready=false,observer,lastHeight;
 window.addEventListener('message',event=>{
  const msg=event.data;
  if(event.source!==window.parent||msg?.jsonrpc!=='2.0')return;
  if(!ready&&msg.id===initId&&msg.result?.protocolVersion==='2026-01-26'){
   ready=true;
   send({method:'ui/notifications/initialized',params:{}});
   observer=new ResizeObserver(()=>{
    const height=Math.ceil(document.body.getBoundingClientRect().height);
    if(height!==lastHeight){lastHeight=height;send({method:'ui/notifications/size-changed',params:{height}})}
   });
   observer.observe(document.body);
  }else if(ready&&msg.method==='ui/resource-teardown'&&msg.id!=null){
   observer?.disconnect();cleanup();cleanupJob();clearTimeout(poll);
   send({id:msg.id,result:{}});
  }
 });
 send({id:initId,method:'ui/initialize',params:{protocolVersion:'2026-01-26',appInfo:{name:'Power Chords',version:revision},appCapabilities:{}}});
}
