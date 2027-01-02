import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {join} from 'node:path';

const hash=text=>"'sha256-"+createHash('sha256').update(text).digest('base64')+"'";
export const allowedConnections='https://identitytoolkit.googleapis.com https://securetoken.googleapis.com https://firestore.googleapis.com';

// The downloadable workbook and original local pages stay network-free. Only the
// Pages build adds pairing. Pin the inline application and sync scripts independently.
export async function hostedPrism(root,document){
 const read=file=>readFile(join(root,file),'utf8');
 const [css,js,qr,license,web]=await Promise.all([
  read('landing/prism-sync.css'),read('landing/prism-sync.js'),read('assets/vendor/prism-qr.js'),
  read('assets/vendor/prism-qr.LICENSE.txt'),read('firebase/prism-sync/web-client.json')
 ]);
 const {projectId,apiKey}=JSON.parse(web);
 const config=JSON.stringify({projectId,apiKey});
 const script=("(()=>{\n'use strict';\nconst config="+config+";\n/* "+license+" */\n"+qr+";\n"+js+"\n})();").replace(/<\/script/gi,'<\\/script');
 // Clearing the hosted workbook can also clear the synced copy.
 document=document.replace('Clear all saved workbook drafts from this browser? This also clears them in other open tabs.', 'Clear your saved workbook here and on any connected devices?');
 document=document.replace('Choose Clear workbook to remove it. Save workbook gives you an optional file to use in another browser.', 'In the online workbook, choose Sync devices at the top of Prism to continue on another device. Once connected, wait for Synced before switching. Save workbook is an optional backup. Clear workbook also clears connected devices.');
 const original=document.match(/<script>([\s\S]*?)<\/script>/)[1];
 return document
  .replace(/script-src [^;"]+/,()=> 'script-src '+hash(original)+' '+hash(script))
  .replace(/style-src ([^;"]+)/,(_,old)=>'style-src '+(old.includes('unsafe-inline')?old:old+' '+hash(css)))
  .replace("; connect-src 'none'",'')
  .replace("form-action 'none'", "form-action 'none'; connect-src "+allowedConnections)
  .replace('</head>',()=>'<style data-prism-sync>'+css+'</style></head>')
  .replace('</body>',()=>'<script data-prism-sync>'+script+'</script>\n</body>');
}
