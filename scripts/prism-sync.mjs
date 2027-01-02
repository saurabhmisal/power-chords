import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {join} from 'node:path';

const hash=text=>"'sha256-"+createHash('sha256').update(text).digest('base64')+"'";
export const allowedConnections='https://identitytoolkit.googleapis.com https://securetoken.googleapis.com https://firestore.googleapis.com';
const frame='https://powerchords.lazo.tools/workflows/prism/metrics.html';

// Add this to the public editor only. Keep local editors and all downloads offline.
export async function withPrismEditorAnalytics(root,html){
 const read=file=>readFile(join(root,'landing',file),'utf8');
 const [events,editor,usage,css]=await Promise.all(
  ['prism-events.js','prism-editor.js','prism-analytics.js','prism-consent.css'].map(read));
 const script=[events,editor,usage,'prismAnalytics(false,true);'].join('\n');
 return html.replace('</head>',()=>`<style>${css}</style></head>`)
  .replace('</body>',()=>`<script>document.addEventListener('DOMContentLoaded',()=>{\n${script}\n});</script></body>`);
}

// The Google tag lives in a fixed, empty document. It cannot auto-track form
// interactions or route changes in the worksheet through its own DOM listeners.
export async function prismMetricsFrame(root){
 const read=file=>readFile(join(root,'landing',file),'utf8');
 const [shared,events,transport]=await Promise.all(['analytics.js','prism-events.js','prism-metrics.js'].map(read));
 const ids=new Set(shared.match(/\bG-[A-Z0-9]{8,12}\b/g));
 if(ids.size!==1)throw Error('Expected one designated GA4 ID in the Lazo integration');
 const code=events+'\n'+transport.replace('GA4_MEASUREMENT_ID',[...ids][0]);
 return `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="robots" content="noindex,nofollow"><meta name="referrer" content="no-referrer">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src ${hash(code)} https://www.googletagmanager.com/gtag/js; connect-src https://*.google-analytics.com https://*.analytics.google.com; img-src https://*.google-analytics.com; base-uri 'none'; form-action 'none'">
<title>Prism analytics</title></head><body><script>${code}</script></body></html>`;
}

// The downloadable workbook and original local pages stay network-free. Only the
// Pages build adds pairing. Pin the inline application and sync scripts independently.
export async function hostedPrism(root,document){
 const read=file=>readFile(join(root,file),'utf8');
 const [syncCSS,js,qr,license,web,events,metrics,consentCSS]=await Promise.all([
  read('landing/prism-sync.css'),read('landing/prism-sync.js'),read('assets/vendor/prism-qr.js'),
  read('assets/vendor/prism-qr.LICENSE.txt'),read('firebase/prism-sync/web-client.json'),
  read('landing/prism-events.js'),read('landing/prism-analytics.js'),read('landing/prism-consent.css')
 ]);
 const css=syncCSS+consentCSS;
 const {projectId,apiKey}=JSON.parse(web);
 const config=JSON.stringify({projectId,apiKey});
 const script=("(()=>{\n'use strict';\nconst config="+config+";\n/* "+license+" */\n"+qr+";\n"+events+'\n'+metrics+'\n'+js+"\n})();").replace(/<\/script/gi,'<\\/script');
 // Expose only public navigation keys from the isolated workbook renderer.
 if(document.includes('id="workbook-status"')){
  const draw='rail();stage.replaceChildren();';
  if(!document.includes(draw))throw Error('Prism workbook navigation hook missing');
  document=document.replace(draw,`stage.dataset.prismPage=state.page;
 stage.dataset.prismItem=state[{learn:'reading',practice:'exercise',decide:'tool',test:'step'}[state.page]];
 ${draw}`);
 }
 // Clearing the hosted workbook can also clear the synced copy.
 document=document.replace('Clear all saved workbook drafts from this browser? This also clears them in other open tabs.', 'Clear your saved workbook here and on any connected devices?');
 document=document.replace('Choose Clear workbook to remove it. Save workbook gives you an optional file to use in another browser.', 'In the online workbook, choose Sync devices at the top of Prism to continue on another device. Once connected, wait for Synced before switching. Save workbook is an optional backup. Clear workbook also clears connected devices.');
 const original=document.match(/<script>([\s\S]*?)<\/script>/)[1];
 return document
  .replace(/script-src [^;"]+/,()=> 'script-src '+hash(original)+' '+hash(script))
  .replace(/style-src ([^;"]+)/,(_,old)=>'style-src '+(old.includes('unsafe-inline')?old:old+' '+hash(css)))
  .replace("; connect-src 'none'",'')
  .replace("form-action 'none'", "form-action 'none'; frame-src "+frame+"; connect-src "+allowedConnections)
  .replace('</head>',()=>'<style data-prism-sync>'+css+'</style></head>')
  .replace('</body>',()=>'<script data-prism-sync>'+script+'</script>\n</body>');
}
