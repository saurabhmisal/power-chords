export function valueDemo(kind='skill',prefix='') {
 const stem=prefix+'assets/demos/'+kind;
 const title=kind==='feedback'?'Three comments. A better next question.':'A task, an approach, a result to review.';
 const steps=kind==='feedback'?['Read the source comments.','Keep supporting comments with each theme.','Choose a next check before deciding what to change.']:['Bring your information and a question.','Use the skill to guide the approach.','Review the result in your AI app against the original information.'];
 return `<figure class="value-demo" data-value-demo><div class="value-demo-media"><picture><source media="(max-width:600px)" srcset="${stem}-mobile.jpg"><img src="${stem}-desktop.jpg" width="960" height="600" alt="${steps.join(' ')}"></picture><img class="value-demo-animation" alt="" aria-hidden="true" data-desktop="${stem}-desktop.gif" data-mobile="${stem}-mobile.gif"></div><figcaption><strong>${title}</strong>Prepared GIF. Your AI app creates the response.</figcaption><details><summary>Read the walkthrough</summary><ol>${steps.map(s=>`<li>${s}</li>`).join('')}</ol></details></figure>`;
}
