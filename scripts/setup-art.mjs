// Static first for reduced motion and for visitors without JavaScript.
export const setupScenes=['pick','chat','review','download','notes','project'];
export function setupArt(scene,prefix=''){
  const path=prefix+'assets/setup/';
  const alternate=scene==='chat'?` data-project="${path}project"`:'';
  return `<img class="setup-gif" width="140" height="92" alt="" loading="lazy" src="${path}${scene}.png" data-scene="${path}${scene}"${alternate}>`;
}
export const gifControl='<button class="gif-control" type="button" hidden>Pause GIFs</button>';
