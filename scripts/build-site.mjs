import {resolve} from 'node:path';
import {buildLanding} from './landing.mjs';
import {accountOrigin} from './workflow-experience.mjs';

const origin=accountOrigin(process.env.LAZO_ACCOUNT_ORIGIN);
// Pages builds without launch variables. Preserve explicit QA settings, including empty values.
if(origin==='https://accounts.lazo.tools' &&
   process.env.LAZO_DISCORD_URL===undefined && process.env.LAZO_SUPPORT_EMAIL===undefined){
  process.env.LAZO_DISCORD_URL='https://discord.gg/RUWZvFqb3r';
  process.env.LAZO_SUPPORT_EMAIL='connect@lazo.tools';
}
await buildLanding(resolve(import.meta.dirname,'../site'),{accountOrigin:origin,canonicalLinks:true});
console.log('Built Power Chords landing page, capability library, and portable downloads.');
