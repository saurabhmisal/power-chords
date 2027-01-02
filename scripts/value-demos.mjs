export function valueDemo(kind='skill',prefix='') {
 const stem=prefix+'assets/demos/'+kind;
 const title=kind==='feedback'?'Three comments. A better next question.':'Turn customer comments into a problem brief.';
 const steps=kind==='feedback'?['Read the source comments.','Keep supporting comments with each theme.','Choose a next check before deciding what to change.']:['Bring your information and a question.','Use the skill to guide the approach.','Review the result in your AI app against the original information.'];
 return `<figure class="value-demo" data-value-demo><div class="value-demo-media"><picture><source media="(max-width:600px)" srcset="${stem}-mobile.jpg?v=gif-copy-20270102"><img src="${stem}-desktop.jpg?v=gif-copy-20270102" width="960" height="600" alt="${steps.join(' ')}"></picture><img class="value-demo-animation" alt="" aria-hidden="true" data-desktop="${stem}-desktop.gif?v=gif-copy-20270102" data-mobile="${stem}-mobile.gif?v=gif-copy-20270102"></div><figcaption><strong>${title}</strong></figcaption><details><summary>Read the walkthrough</summary><ol>${steps.map(s=>`<li>${s}</li>`).join('')}</ol></details></figure>`;
}
