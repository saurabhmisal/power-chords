// Each activity works on a separate copy of the tool's sample. Only expose
// decisions that make sense for this scenario. The real editor renders every change.
export function activityFor(key, sample){
 const choose=(key,label,...items)=>({key,label,choices:items.map(x=>Array.isArray(x)?x:[x,x])});
 const slide=(key,label,min,max,unit='',step=1)=>({key,label,min,max,unit,step});
 const write=(key,label,...ideas)=>({...choose(key,label,...ideas),write:true});
 const yes=(key,label,on,off)=>choose(key,label,[off,false],[on,true]);
 const activity=(title,task,controls,feedback,start={})=>({title,task,controls,feedback,start:{...sample,...start}});
 const lines=text=>text.trim().split('\n').filter(Boolean);
 const col=(text,n)=>lines(text).map(row=>row.split('|')[n].trim());
 const words=text=>text.trim().split(/\s+/).filter(Boolean).length;
 const {round,ceil}=Math;
 switch(key){
 case '01': return activity('Find the workout people can’t start',
  'A fitness team can fix one problem. Compare the interview themes, then add a new member’s comment and see if it changes your priority.',
  [choose('theme','Filter the interviews',['All',''],'Equipment','Timing','Pace'),
   choose('quotes','New interview',['Original five',sample.quotes],['“I train after midnight.”',sample.quotes+'\nP5 | Timing | I train after midnight.'],['“I need a mat.”',sample.quotes+'\nP5 | Equipment | I need a mat.'])],
  v=>{const themes=col(v.quotes,1);const n=themes.filter(x=>x===(v.theme||'Equipment')).length;return (v.theme||'Equipment')+' comes up '+(n===1?'once':n+' times')+'. '+(v.theme==='Timing'?'Try an on-demand class.':v.theme==='Pace'?'Test a slower walkthrough.':'Test a routine that needs no equipment.')});
 case '02': return activity('Plan lunch for a busy opening day',
  'The kitchen can make 150 lunches. Adjust how many people see the offer and how many order. Find a plan that fills the kitchen without turning people away.',
  [slide('reach','People who see the offer',100,2000,'',25),slide('rate','Share who order',1,40,'%')],
  v=>{const spare=150-round(v.reach*v.rate/100);return spare>0?spare+' lunches left to sell. Try reaching more people.':spare<0?-spare+' orders over capacity. Cap orders or add another cook.':'Exactly 150 lunches. A higher response would need a waiting list.'});
 case '03': return activity('Spot the surprise fee',
  'A guest wants the full price before checkout. Compare two booking flows and find the first screen that discloses the fee.',
  [choose('feature','Look for','Includes fees','Excludes fees','Cancellation terms'),yes('different','Screens to inspect','Differences only','All screens')],
  v=>v.feature==='Includes fees'?'Pine Inn shows the full cost one screen earlier.':v.feature==='Excludes fees'?'Orchard leaves fees out of the room price. Check its checkout screen.':'Orchard has a blank entry. Check the policy before claiming it is missing.');
 case '04': return activity('Find who can approve a school trial',
  'The school is changing responsibilities. Reassign a role and check what work loses its owner.',
  [choose('index','Change the role of',['Teacher',1],['Coordinator',2],['Principal',3]),choose('role','New role','As recorded','Champion','Reviewer','Approver','Contributor')],
  v=>{const roles=col(v.stakeholders,1),old=roles[v.index-1];return v.role==='As recorded'||v.role===old?col(v.stakeholders,0)[v.index-1]+' remains the '+old.toLowerCase()+'. Try assigning someone else that role.':'The '+old.toLowerCase()+' role is now open. Confirm who will take it.'});
 case '05': return activity('Check whether a complaint holds up',
  'A meal service wants to fix skipped recipes. Remove a source, then see what a second customer can confirm.',
  [choose('exclude','Leave out',['Nothing',''],'Diary','Interview'),choose('entries','Follow-up evidence',['Original notes',sample.entries],['Add support ticket',sample.entries+'\nLate pickup | Support | The pickup desk shut at six'])],
  v=>{const n=lines(v.entries).filter(x=>x.startsWith('Late')&&(!v.exclude||!x.includes(v.exclude))).length;return (n===1?'One source still mentions':n+' sources still mention')+' late pickup. '+(n>1?'Compare their timestamps.':n?'Look for a second report.':'Keep the claim out of the findings.')});
 case '06': return activity('Fit a reading pack into 30 pages',
  'A copied manual takes up most of the budget. Decide whether a revised file belongs in the pack and watch the page count.',
  [yes('dedupe','Copies with the same content','Skip copies','Include copies'),choose('files','Manual in the second folder',['Same edition',sample.files],['Revised edition',sample.files.replace('manual-copy.pdf | 24 | manual-3','manual-v4.pdf | 24 | manual-4')])],
  v=>v.dedupe&&v.files===sample.files?'28 pages fit. The duplicate manual was counted once.':v.files===sample.files?'52 pages. Both copies have the same content.':'52 pages. Different editions need a human choice before dropping one.');
 case '07': return activity('Repair a misread room sign',
  'The sign says “North Gate Room 4A”. Raise the review threshold to catch uncertain words, then correct the two zeros in word 3.',
  [slide('threshold','Flag words below',40,100,'%'),choose('edits','Word 3',['Keep R00m',''],['Replace with Room','3 | Room'])],
  v=>{const n=JSON.parse(v.source).lines.filter((x,i)=>x.confidence*100<v.threshold&&!(i===2&&v.edits)).length;return (n===1?'One word':n+' words')+' left to check. '+(v.edits?'The corrected line now matches the sign.':v.threshold<=54?'The mistake slipped through. Raise the threshold.':'Compare R00m with the sign.')});
 case '08': return activity('Trace a connection through old letters',
  'Follow Asha’s link to Vik. Compare the network before and after finding a letter that documents it.',
  [choose('focus','Center the graph on','Asha','Vik','Leela','Maya'),choose('edges','Evidence for Vik',['No citation',sample.edges],['Attach Letter 9',sample.edges+' Letter 9'])],
  v=>v.edges===sample.edges?'The Asha to Vik link still lacks a source.':'Letter 9 now supports the link. Select Vik to see the direct connection.');
 case '09': return activity('Find the pickup deadline',
  'Search a tiny help center. Try a broad word, then narrow it until the first result tells you when pickup closes.',
  [write('query','Search passages','pickup','pickup window','returns'),slide('limit','Maximum results',1,3)],
  v=>/window|six|closes/i.test(v.query)?'Check D1 for the exact closing time.':/pickup/i.test(v.query)?'Pickup appears in two passages. Add “window” to focus on the deadline.':'Look for the word “window” in the pickup policy.');
 case '10': return activity('Make a reading feature testable',
  'Two devices have saved different pages. Pick a rule for that conflict and a way to measure whether readers can resume.',
  [choose('requirements','When saved positions disagree',['No rule',sample.requirements],['Latest wins',sample.requirements+' Restore the most recent save'],['Let me choose',sample.requirements+' Show both lines and open the selected one']),
   choose('metric','Success measure',['Unknown baseline',sample.metric],['Set a target','At least 95 of 100 attempts reopen the expected line'])],
  v=>v.requirements===sample.requirements?'Two tests exist. The conflict still has no expected result.':v.metric===sample.metric?'All three cases have tests. Add a measurable target.':'Run 100 resume attempts including a conflict. Count the correct lines.');
 case '11': return activity('Shorten the wait for a parcel',
  'Locate the longest delay. Change the courier schedule and see if the parcel can reach the depot within an hour.',
  [choose('failed','Inspect the wait after',['Packing',1],['Scheduling',2],['Collection',3]),choose('steps','Wait for collection',...[45,30,15].map(n=>[n+' min',sample.steps.replace('45',n)]))],
  v=>{const n=col(v.steps,2).reduce((a,b)=>a+Number(b),0);return n>60?n-60+' minutes over the target. Try an earlier pickup.':'One hour from packing to scan. Packing now takes the most time.'});
 case '12': return activity('Reschedule a reading app release',
  'Sync has to ship before cross-device reading. Move a feature and look for a dependency that now lands too late.',
  [choose('move','Feature',['Sync position',1],['Resume anywhere',2],['Reading streak',3]),choose('to','Ship in','As planned','Q1','Q2','Q3','Q4')],
  v=>{const q=[1,2,3];if(v.to!=='As planned')q[v.move-1]=+v.to[1];return col(v.plan,0)[v.move-1]+' · Q'+q[v.move-1]+'. '+(q[0]>=q[1]?'Move sync earlier than resume.':q[1]>=q[2]?'Resume needs to land before streaks.':'Each prerequisite has its own earlier quarter.');});
 case '13': return activity('Choose the next shopping feature',
  'Repeat orders look cheap to build. Double the effort estimate and decide how much confidence you need before picking a winner.',
  [choose('opportunities','Effort for repeat orders',['One week',sample.opportunities],['Two weeks',sample.opportunities.replace('70 | 1','70 | 2')]),slide('floor','Minimum confidence',0,100,'%',5)],
  v=>v.floor>90?'No option qualifies. Gather more evidence.':v.floor>70?'Repeat orders fall below your cutoff. Shared lists lead.':v.opportunities===sample.opportunities?'Repeat orders lead on impact per week.':'Shared lists take the lead when repeat orders cost twice as much.');
 case '14': return activity('Size a booking experiment',
  'Half of 200 daily visitors see earlier time slots. Plan for 50 extra bookings in the test group compared with the control.',
  [slide('variant','Booking rate with early slots',8,25,'%'),slide('days','Test length',1,28,' days')],
  v=>{const n=(v.variant-v.baseline)*v.days;return n+' projected difference in bookings. '+(n>=50?'The scenario clears the target. Check errors before rollout.':'Try more days or a larger effect. This is a planning estimate.')});
 case '15': return activity('Repair a seat reservation request',
  'Build a request for seat 12B. Add the missing keys and see what the booking service would still need.',
  [choose('body','Fields in the request',['Trip only','{"trip":"B13"}'],['Add seat','{"trip":"B13","seat":"12B"}'],['Add request ID',sample.body]),choose('required','Service contract',['Basic','trip, seat'],['Safe retry',sample.required])],
  v=>{const missing=v.required.split(', ').filter(k=>!(k in JSON.parse(v.body)));return missing.length?'Missing '+missing.join(' and ')+'. Add these before sending.':v.required===sample.required?'All three keys are present. The service can identify retries.':'The basic check passes. Try requiring a request ID for retries.'},{body:'{"trip":"B13"}'});
 case '16': return activity('Test checkout on a pizza order',
  'Empty the basket to find the error state. Then add food, switch to pickup and confirm the order in the prototype.',
  [slide('pizza','Margheritas',0,4),slide('tea','Iced teas',0,4),choose('method','Collect by','Delivery','Pickup')],
  v=>!v.pizza&&!v.tea?'An empty basket should block checkout.':v.review?'The prototype shows confirmation. No order was sent.':v.method==='Pickup'?'Pickup removes the delivery charge. Try confirming.':'Switch to pickup to compare the total.');
 case '17': return activity('Trace what a Save button does',
  'Find the function shared by Save and Remove. Introduce a second write path and check which callers still share code.',
  [choose('symbol','Trace function','save','remove','store','refresh'),choose('code','Remove behavior',['Use store',sample.code],['Erase directly',sample.code.replace('store(id)','erase(id)')])],
  v=>v.code===sample.code?'Both actions call store. A change there can affect both.':'Remove now bypasses store. Follow save to find the remaining caller.');
 case '18': return activity('See what breaks when search goes down',
  'Take a service offline, then give the website a direct fallback. Follow the arrows to see who still depends on the outage.',
  [choose('down','Simulate outage','Storage','Index','Search','API'),choose('links','Website route',['Through API',sample.links],['Static fallback',sample.links.replace('Website | API','Website | Cache')])],
  v=>(v.links===sample.links?'Website and mobile both depend on the API.':'The website can use its cache. Mobile still needs the API.')+(v.down==='Storage'?' The reporting service also needs storage.':' The reporting service still has storage.'));
 case '19': return activity('Track down a seat counter bug',
  'A basket starts with two seats. Remove one and inspect the recorded counts. Compare the original trace with the retest.',
  [choose('index','Inspect action',['Add',1],['Remove',2],['Clear',3]),choose('events','Recorded trace',['Original',sample.events],['Retest',sample.events.replace('1 | 3','1 | 1')])],
  v=>v.events===sample.events?'Removing one added one instead. Compare the expected and observed counts.':'All three observations match. Keep the removal case as a regression test.');
 case '20': return activity('Decide if a scanner update can ship',
  'The owner is ready to sign off. Simulate a failed rollback rehearsal and check whether an approval alone clears the release.',
  [choose('gate1','Rollback rehearsal','Passed','Failed','Pending'),choose('gate2','Owner review','Pending','Passed','Failed')],
  v=>v.gate0!=='Passed'?'Recheck the acceptance tests.':v.gate1!=='Passed'?'Repeat the rollback rehearsal before shipping.':v.gate2==='Passed'?'All sample checks passed. The release can go to final review.':'The owner still needs to sign off. No software is deployed.');
 case '21': return activity('Design a pickup form for a phone',
  'Compare the desktop and phone layouts. Move the address first and rename the button to make the next step clear.',
  [choose('device','Screen','Desktop','Phone'),choose('labels','Start with',['Name',sample.labels],['Address','Pickup address\nCollection date\nFull name\nPhone']),write('submit','Button text','Book pickup','Check availability')],
  v=>v.device==='Phone'?'The phone stacks each field. Check the numbered reading order.':'Read across the two columns, then switch to a phone.');
 case '22': return activity('Double-book a court on purpose',
  'Walk through the booking screen. Before you confirm, mark the court as taken. Recover from the conflict and try a free time.',
  [choose('slot','Time','Friday at 6 pm','Saturday at 9 am'),yes('occupied','Availability','Taken','Free')],
  v=>v.state==='Conflict'||v.state==='Confirmed'&&v.occupied?'The booking hit a conflict. Start again with a free slot.':v.state==='Confirmed'?'The free slot reached confirmation. This was a simulation.':v.state==='Review'?'Try the booking with the current availability.':'Press Review slot in the phone preview.');
 case '23': return activity('Trace a guest pass at the door',
  'Change the gate decision and repeat the final message. Inspect which instruction the app could receive twice.',
  [choose('messages','Gate decision',['Approved',sample.messages],['Denied',sample.messages.replace('Approved','Denied').replace('Admit guest','Refuse entry')]),yes('retry','Last message','Send twice','Send once')],
  v=>v.retry?'The last instruction appears twice. Use a request ID to prevent a duplicate action.':'Four messages cover one round trip. Follow the reply back to the app.');
 case '24': return activity('Fit a shelf into an alcove',
  'Leave 10 mm on each side. Adjust the shelf and opening, then check the front view before downloading the model.',
  [slide('width','Shelf width',760,1000,' mm',10),slide('opening','Alcove width',800,1000,' mm',10),choose('view','View','Perspective','Front')],
  v=>{const d=v.opening-v.width-20;return d<0?'Reduce the shelf by '+(-d)+' mm for the requested gaps.':d?d+' mm of extra space. Widen the shelf for a closer fit.':'Exact fit for the two 10 mm gaps.'});
 case '25': return activity('Split the work for an event brief',
  'Choose whether venue research can begin as soon as RSVPs arrive. Inspect what the reviewer and planner must wait for.',
  [choose('tasks','Before comparing venues',['Get RSVPs',sample.tasks],['Check capacity',sample.tasks.replace('venues | Planner | 1','venues | Planner | 2')]),choose('focus','Inspect handoff',['Capacity',2],['Venues',3],['Review',4])],
  v=>v.tasks===sample.tasks?'Capacity and venues share the same starting point. Assign separate people if timing overlaps.':'Capacity now blocks venue research. The review waits for both.');
 case '26': return activity('Design a complaint review routine',
  'Choose who handles new complaints, what they produce and how often they check the queue. Inspect the next three runs.',
  [choose('owner','Owner','Product lead','Support lead'),choose('target','Deliverable','Customer discovery','PRD','Experiment plan'),slide('hours','Time between reviews',4,48,' h',4)],
  v=>v.owner+' would prepare the third review after '+3*v.hours+' hours. This schedule stays local.');
 case '27': return activity('Repair a download sequence',
  'A browser plan tries to save a file too early. Use the move buttons in the result to put the steps in order.',
  [choose('steps','Start with',['Early save',sample.steps.replace('Select item\nSave file','Save file\nSelect item')],['Scrambled list','Read list\nOpen page\nSave file\nSelect item']),write('expected','File to collect','Release notes PDF','Install guide PDF')],
  v=>v.steps===sample.steps?'Every prerequisite is met. The plan ends with the selected file.':'Read from the top. Move each missing prerequisite before the step that needs it.',{steps:sample.steps.replace('Select item\nSave file','Save file\nSelect item')});
 case '28': return activity('Turn interviews into a work plan',
  'Readers keep losing their place. Choose how to organize their reports, then decide whether to end with a spec, a test or a roadmap.',
  [choose('first','Start with','Customer discovery','Evidence map'),choose('third','After the product spec','Roadmap','Experiment plan',['Stop here','End'])],
  v=>v.third==='End'?'Two steps deliver a product spec. The delivery schedule stays open.':v.third==='Roadmap'?'The roadmap uses the spec to sequence releases.':'The experiment uses the spec to define what to test.');
 case '29': return activity('Give a reviewer the least access needed',
  'Find a role that can propose calendar edits without publishing them. Then mark the material restricted and check again.',
  [choose('role','Role','Viewer','Reviewer','Owner'),choose('action','Attempt','Read','Edit','Publish'),yes('restricted','Material','Restricted','Ordinary')],
  v=>v.restricted?'Only the owner can access restricted material in this model.':v.role==='Reviewer'?'Reviewers can propose edits. Publishing remains blocked.':'Try the reviewer role and inspect the Edit row.');
 case '30': return activity('Find the largest stock counts',
  'Group inventory by department. Compare totals with the largest single entry, then remove entries with fewer than seven units.',
  [choose('operation','Calculate','Sum','Highest','Mean','Count'),slide('minimum','Keep entries with at least',0,10,' units')],
  v=>{const n=col(v.rows,1).filter(x=>Number(x)>=v.minimum).length;return n+' of 5 rows reach the calculation. '+(v.operation==='Highest'?'Home has the largest single entry when included.':'The filter runs before grouping.')});
 case '31': return activity('Explain a Sunday dip',
  'Compare active learners across the whole week and the weekend. Test how a Saturday spike changes the headline.',
  [choose('window','Chart window','All periods','Last 6','Last 3'),choose('rows','Saturday traffic',['80 learners',sample.rows],['60 learners',sample.rows.replace('80','60')])],
  v=>v.rows===sample.rows?'Sunday fell 10% from Saturday. Check the average before calling it a weak day.':'Sunday rose 20% from the revised Saturday count. Sunday itself did not change.');
 case '32': return activity('Find where new learners drop out',
  'Track 1,000 signups. Let more learners complete a review and keep four in five reviewers returning. Compare step rates with overall retention.',
  [choose('funnel','Review completions',...[400,500,650].map(n=>[String(n),sample.funnel.replace('400',n).replace('320',n*.8)])),choose('base','Percentages relative to','Previous stage','First stage')],
  v=>{const n=+col(v.funnel,1)[3];return n+' learners return. That is 80% of reviewers and '+n/10+'% of signups.'});
 case '33': return activity('Catch a regression in an agent reply',
  'Compare the answers with three expected values. Type a different reply, or load another draft and filter to failures.',
  [choose('replies','Candidate replies',['Original',sample.replies],['Fix count',sample.replies.replace('4 | 5','4 | 4')],['New mistake',sample.replies.replace('4 | 5','4 | 4').replace('Ready','Waiting')]),yes('failures','Show','Mismatches','All cases')],
  v=>{
   const misses=lines(v.replies).map(line=>line.split('|').map(x=>x.normalize('NFKC').trim().toLowerCase())).filter(([,a,b])=>a!==b);
   return misses.length?'Check '+misses.map(([name])=>name).join(' and ')+'. Capitalization alone won’t cause a failure.':'All three match. Add an unseen case before trusting a new release.';
  });
 case '34': return activity('Forecast next month’s visitors',
  'A team is planning staff four weeks out. Change the latest observation, extend the forecast and compare the high and low estimates.',
  [choose('values','Latest week',...[120,180,240].map(n=>[String(n),sample.values.replace('180',n)])),slide('horizon','Weeks ahead',1,8)],
  v=>v.horizon<4?'Extend the table to T+4 to cover the month.':'Use the T+4 range to plan coverage. A single unusual week can shift the whole line.');
 case '35': return activity('Pack a print order under $100',
  'A fictional event needs at least 12 programs and 3 posters. Adjust quantities and check the total with the sample tax.',
  [slide('programs','Programs',1,25),slide('posters','Posters',1,8),slide('rate','Sample tax',0,15,'%')],
  v=>{const n=(4*v.programs+12*v.posters)*(1+v.rate/100);return n>100?'Over budget by $'+(n-100).toFixed(2)+'. Try fewer extras.':v.programs<12||v.posters<3?'The print run still needs 12 programs and 3 posters.':'Order covered with $'+(100-n).toFixed(2)+' to spare.'});
 case '36': return activity('Find the order volume that covers costs',
  'Delivery gets more expensive. Adjust delivery cost and volume until the fictional shop can cover 15,000 in fixed costs.',
  [slide('delivery','Delivery per order',0,225,'',5),slide('quantity','Orders',20,300,'',10)],
  v=>{const margin=v.price-v.cost-v.delivery,n=ceil(v.fixed/margin)-v.quantity;return margin<=0?'Each order contributes zero or less. Volume alone cannot cover fixed costs.':n>0?n+' more orders needed at this cost.':'Fixed costs covered. You are '+(-n)+' orders above break-even.'});
 case '37': return activity('Balance a maintenance queue',
  'A leak, a fan and a broken lock need attention. Set a response deadline and move one ticket to Sam. Check who owns the oldest issue.',
  [choose('index','Assign to Sam',['Leak',1],['Fan',2],['Lock',3]),slide('limit','Flag after',1,12,' h')],
  v=>(v.index===1?'Sam':'Dev')+' owns the nine-hour leak. '+(v.limit<=9?'It needs attention now.':'It is inside the current deadline.'));
 case '38': return activity('Make room for interruptions',
  'Keep one fifth of the week free for urgent work. Move engineering hours into next week until all teams have enough time.',
  [slide('buffer','Reserve',0,40,'%',5),choose('plan','Engineering work this week',...[54,48,42].map(n=>[n+' h',sample.plan.replace('54',n)]))],
  v=>{const d=+col(v.plan,2)[0]-60*(1-v.buffer/100);return d>0?'Move '+round(d)+' engineering hours to next week.':v.buffer<20?'The team fits. Raise the reserve to 20% to allow for interruptions.':v.buffer>30?'Design now needs more time. Check the other teams too.':'Each team fits with at least 20% held back.'});
 case '39': return activity('Pull a deadline from a meeting',
  'Find who agreed to book the hall. Search the transcript, check the timestamp, then write a follow-up with the person and due date.',
  [write('query','Search the meeting','Friday','Ari','noon'),write('notes','Follow-up','Maya will book the hall by Friday.')],
  v=>/Maya/i.test(v.notes)&&/Friday/i.test(v.notes)?'Your note names Maya and Friday. Check the wording at 00:04.':'Listen for the difference between the deadline and the meeting day.');
 case '40': return activity('Fit a voiceover into five seconds',
  'Rewrite the line or change the reading speed. Aim for five seconds and listen to the preview if your browser has a voice.',
  [write('text','Script',['Short cut','Mira followed the light home. A lantern waited on the porch.'],['Original',sample.text]),slide('pace','Reading pace',90,240,' wpm',5)],
  v=>{const n=ceil(60*words(v.text)/v.pace);return n>5?'About '+(n-5)+' seconds too long. Try cutting a phrase before speeding up.':'The estimate fits. Read it aloud to check the pauses.'});
 case '41': return activity('Bring the bass out of a mix',
  'Play the six-second sample. Solo Bass, bring back the other parts and lower Keys. Compare the sound and write a mix note.',
  [choose('session','Take',['First mix','First mix'],['Second mix','Second mix']),write('focus','Mix note','Lower Keys to 40%.','Keep the kick above the bass.')],
  v=>v.session+' · Use the track sliders to change what you hear. Notes describe your choices.',{session:'First mix',focus:'Compare the keys with the bass.'});
 case '42': return activity('Cut a nine-second recipe video',
  'Make all three captions readable in nine seconds. Compare the short script with a longer opening and adjust the timing.',
  [choose('scenes','Opening',['Quick cut',sample.scenes],['Detailed cut',sample.scenes.replace('Chop tomatoes and mix with herbs.','Chop the tomatoes into small cubes and mix them with fresh herbs.')]),slide('seconds','Time per shot',1,8,' s')],
  v=>words(lines(v.scenes)[0])>3*v.seconds?'The first caption needs more time or fewer words.':v.seconds>3?'The captions fit but the video runs long.':'All three captions fit within nine seconds at three words per second.');
 case '43': return activity('Match a trail page to a search',
  'Imagine looking for a two-kilometer walk. Try a search phrase and rewrite the title so visitors can recognize the route.',
  [write('keyword','Search phrase','Meadow Loop','2 km','orchard'),write('headline','Page title','Meadow Loop · 2 km orchard walk','Trail guide')],
  v=>v.headline.toLowerCase().includes(v.keyword.trim().toLowerCase())?'“'+v.keyword+'” appears in the title. Check the description for the same promise.':'The title misses the phrase. Add it only if it describes the route.');
 case '44': return activity('Move a launch without missing a deadline',
  'Station signs are delayed. Push the launch back a week, check the new sign deadline and decide whether the plan is ready.',
  [choose('date','Launch date',['18 Jan','2027-01-18'],['25 Jan','2027-01-25'],['1 Feb','2027-02-01']),yes('ready','Preparations','Complete','Waiting')],
  v=>'Signs are due '+new Date(Date.parse(v.date)-172800000).toISOString().slice(0,10)+'. '+(v.ready?'The plan can go to review.':'Keep the launch on hold until the signs arrive.'));
 case '45': return activity('Write one flower offer for three channels',
  'Turn the same offer into a short message and a landing page. Edit the call to action while keeping the 2 pm cutoff visible.',
  [choose('channel','Format','Email','WhatsApp','Landing page'),write('title','Headline','Flowers by tonight','Fresh bouquets today'),write('action','Call to action','Order before 2 pm','Choose your bouquet')],
  v=>v.channel==='Landing page'?'The action becomes a button. Read it alongside the delivery promise.':v.channel==='Email'?'The headline becomes the subject. Check it against the offer.':'The offer and action share one line. Check the character count.');
 case '46': return activity('Get ten more listings published',
  'A photo checklist could help more sellers finish. Change the expected lift and test how many listings would make it through.',
  [slide('lift','Increase in photo completion',0,50,' points'),slide('end','Current publications from 42 photos',15,42)],
  v=>{const n=round(v.start*Math.min(1,v.middle/v.start+v.lift/100)*v.end/v.middle)-v.end;return n+' extra listings projected. '+(n>=10?'Test the assumption and watch rejection rates.':'The plan falls short of ten. Check where sellers drop out.')});
 case '47': return activity('Pick the next skill to learn',
  'Compare three job descriptions. Show only full matches, then add one skill and see which roles become a match.',
  [yes('exact','Roles to show','Full matches','All roles'),choose('skills','Add a skill',['Current skills',sample.skills],['Mentoring',sample.skills+', mentoring'],['Statistics',sample.skills+', statistics'])],
  v=>v.skills===sample.skills?'Product designer meets every listed requirement.':v.skills.includes('mentoring')?'Design lead also matches. Prepare a concrete mentoring example.':'UX researcher also matches. Choose a project that used statistics.');
 case '48': return activity('Rehearse a concise interview answer',
  'Explain what you changed at reception and include the result. Set a time limit and use Start to rehearse aloud.',
  [write('result','What changed','The wait fell by five minutes.','The queue got shorter.'),slide('seconds','Rehearsal limit',30,180,' s',15)],
  v=>/five|\d/i.test(v.result)?'Keep the size of the improvement and explain how you measured it.':'Make the outcome concrete with a measured change if you have one.');
 case '49': return activity('Find a meeting spot for a group',
  'Move your starting point and increase the group size. Find the nearest place with enough spaces, then try a group of seven.',
  [choose('lon','Starting point',['West',73.841],['Center',73.856],['East',73.881]),slide('need','People',1,8)],
  v=>{const n=col(v.sites,3).filter(x=>+x>=v.need).length;return n?(n===1?'One location has':n+' locations have')+' room for '+v.need+'. Compare straight-line distances before checking travel time.':'No location fits. Split the group or expand the search.'});
 case '50': {
  const loop=JSON.parse(sample.geo);
  loop.features.push({type:'Feature',geometry:{type:'LineString',coordinates:[[73.84,18.51],[73.88,18.51]]}});
  return activity('Connect two dead ends',
   'Inspect a small street network. Link the two southern endpoints and switch map layers to see how the junctions change.',
   [choose('mode','Highlight','Dead ends','Junctions','Through points'),choose('geo','Street layout',['Original',sample.geo],['Connect south',JSON.stringify(loop)] )],
   v=>v.geo===sample.geo?'Three roads end without a way through. Try the southern connection.':'Two dead ends became through points. Only the northern branch still ends.',{mode:'Dead ends'});
 }
 case '51': return activity('Map parks with at least four sightings',
  'Filter sightings to narrow down field visits. Change marker size to compare counts and see which parks meet the cutoff.',
  [slide('cut','Minimum sightings',1,7),yes('scale','Marker size','By count','Equal size')],
  v=>{const sites=col(v.sites,0).filter((_,i)=>+col(v.sites,3)[i]>=v.cut);return sites.length?'Visit '+sites.join(' and ')+'. The source counts stay the same.':'No park meets that cutoff. Try six or fewer.'});
 case '52': return activity('Pick two sites for a field visit',
  'Your team can visit two sites. Set a reporting threshold, then add four reports of a broken tap and revise the shortlist.',
  [slide('threshold','Minimum reports',1,8),choose('records','Field log',['Original',sample.records],['Four more at East',sample.records.replace('tap | 2','tap | 6')])],
  v=>{const n=col(v.records,2).filter(x=>+x>=v.threshold).length;return n===2?'Two sites fit. Check the suggested follow-up before heading out.':n>2?'Too many sites. Raise the cutoff or compare urgency.':'Room for another visit. Lower the cutoff to see more issues.'});
 case 'no-ai-slop': return activity('Shorten a claim without changing it',
  'The pilot may reach 12 stores in June. Edit the sentence to cut the filler while keeping the uncertainty and the numbers.',
  [choose('original','Source',['Pilot',sample.original],['New estimate',sample.original.replace('12','18')]),write('revision','Your rewrite',['Shorter',sample.revision],['Stronger','The pilot will cover 18 stores in June.'])],
  v=>!(/\bmay\b/i.test(v.revision)&&/June/i.test(v.revision)&&v.revision.match(/\d+/g)?.join()===v.original.match(/\d+/)[0])?'Check “may”, the store count and June. The rewrite could change the claim.':'You kept the three details. Compare the full meaning before using the edit.',{revision:sample.original});
 case 'prism': return activity('Decide who reviews support drafts',
  'Choose a pilot policy. Include hard cases in the evidence and decide what would make you stop the trial.',
  [choose('decision','Pilot policy',['Review every draft',sample.decision],['Review a sample','Review one in five support drafts.']),choose('evidence','Trial results',['Routine only',sample.evidence],['Include hard cases','Reviewers accepted 8 of 12 routine drafts.\nOne of four difficult drafts contained a serious factual error.']),write('stop','Stop the trial if',['One serious error',sample.stop],['Two errors','Two drafts contain serious factual errors.'])],
  v=>v.evidence===sample.evidence?'Difficult cases were excluded. Test them before reducing review.':v.stop===sample.stop?'The serious error meets your stop rule. Pause and inspect the failure.':'Check the serious error against your revised stop rule before proceeding.');
 case 'reel-to-knowledge': return activity('Turn a recipe clip into a searchable note',
  'Find when to add the herbs. Search the captions, then save the timestamp and instruction together in the note.',
  [write('query','Find in clip','herbs','bread','tomatoes'),write('notes','Takeaway','00:14 · Finish with fresh herbs.','00:08 · Toast the bread.')],
  v=>/00:14/.test(v.notes)&&/herbs/i.test(v.notes)?'The note points back to the finishing step. Save the draft to keep it.':'Look for “herbs” and include the matching timestamp in the takeaway.');
 default: throw Error('Missing activity for '+key);
 }
}
