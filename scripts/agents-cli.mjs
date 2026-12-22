import {publishedEditor} from './editor-links.mjs';
import {ProductSenseAgent,productSenseDefinition,productSenseCoverage} from '../src/agents/product-sense.mjs';
import {CodexConnection} from '../src/runtime/codex.mjs';
import {resolve} from 'node:path';
import {randomUUID} from 'node:crypto';
const [action='list',...args]=process.argv.slice(2);
try{
 let result;
 if(action==='list')result={agents:[{...productSenseDefinition(),editor:publishedEditor('prism')}],coverage:productSenseCoverage()};
 else if(['prepare','run'].includes(action)){
  const question=args.join(' ');
  const agent=new ProductSenseAgent({connection:action==='run'?new CodexConnection():null});
  result=action==='prepare'?agent.prepare({question}):await agent.run({question},{directory:resolve('.local/agent-cli',randomUUID())});
 }else throw Error('Use list, prepare or run. Example: npm run agents -- prepare "/prism decide How should we evaluate an AI product?"');
 console.log(JSON.stringify(result,null,2));
}catch(error){console.error(error.message);process.exitCode=1;}
