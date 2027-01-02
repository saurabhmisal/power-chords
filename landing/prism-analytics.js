// Shared by the two hosted Prism apps and the Prism editor. The standalone files never load this code.
// Honor the same Lazo opt-out, test traffic, browser signals and GA consent as
// the public landing page. A missing, ambiguous or inaccessible grant is not consent.
function prismAnalytics(book, editor=false) {
  const noop = () => {};
  const surface = editor ? 'editor' : book ? 'workbook' : 'worksheet';
  const origin = 'https://powerchords.lazo.tools';
  const base = '/workflows/prism/';
  if (location.origin !== origin || location.pathname !== (editor ? '/editor.html' : base + (book ? 'Prism.html' : 'learn.html'))) return noop;
  if (editor && parent !== window) return noop; // Embedded activity belongs to its landing page.
  const options = new URLSearchParams(location.search).getAll('analytics');
  const excluded = 'lazo.analytics-excluded.v1', consent = 'lazo.ga-consent.v2';
  function store(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
  }
  function pref(key) {
    try { return JSON.parse(localStorage.getItem(key)); } catch { return null; }
  }
  function setCookie(key, value) {
    try { document.cookie = key + '=' + value + '; Max-Age=15552000; Path=/; Domain=lazo.tools; SameSite=Lax; Secure'; } catch {}
  }
  function cookie(key) {
    const items = document.cookie.split(/;\s*/).filter(x => x.startsWith(key + '='));
    return items.length > 1 ? 'blocked' : items[0]?.slice(key.length + 1);
  }
  if (options.some(x => ['test','debug','exclude'].includes(x))) {
    store(excluded, true);
    setCookie('lazo_analytics_excluded', 'true');
    return noop;
  }
  if (navigator.webdriver || options.includes('off')) return noop;
  function choice() {
    try {
      if (navigator.globalPrivacyControl || navigator.doNotTrack === '1' || window.doNotTrack === '1') return 'denied';
      const block = cookie('lazo_analytics_excluded'), optout = cookie('lazo_analytics_optout');
      if (block !== undefined ? block !== 'false' : pref(excluded) === true) return 'denied';
      if (optout !== undefined ? optout !== 'false' : pref('lazo.analytics-consent.v1')?.choice === 'denied') return 'denied';
      const grant = cookie('lazo_ga_consent');
      if (grant !== undefined) return grant === 'granted' ? grant : 'denied';
      const old = pref(consent);
      return old?.choice === 'denied' && Date.now()-old.at < 15552000000 ? 'denied' : 'pending';
    } catch { return 'denied'; }
  }

  // Only consume public catalogue identifiers and navigation state. Never read
  // a draft, form value, field label, query, pairing link or error message.
  const area = document.getElementById(editor ? 'main' : 'stage');
  function screen() {
    if (editor) return ['editor','practice',0];
    if (book) {
      const {prismPage:page,prismItem:item} = area.dataset;
      if (page === 'test') return [page, 'test', {plan:1,log:2,review:3}[item]];
      return [page, item, 0];
    }
    const page = route.page;
    if (page === 'exercise' || page === 'lesson') {
      const entry = byRoute[route.id];
      return [entry?.hold ? 'lesson' : page, entry?.id, 0];
    }
    if (page === 'business-practice' || page === 'business-lesson') return [page, route.id, 0];
    return [page, page, 0];
  }

  let frame, ready=false, queue=[], current, run, prompt, endEditor;
  let restored=book && !document.getElementById('workbook-status').hidden;
  function deliver(hit) {
    if (!ready) {
      if (queue.length < 60) queue.push(hit);
      return;
    }
    try { frame.contentWindow.prismHit(...hit); } catch {}
  }
  function send(event, activity, step=0) {
    if (!frame || !current || choice() !== 'granted' || !validPrismEvent(event,activity,step)) return;
    deliver([event, current.page, activity, step]);
  }
  function leave() {
    if (run && !run.complete) send('prism_activity_exit',run.id,run.step);
    run = null;
  }
  function start(exercise) {
    run = {id:current.id,exercise,step:1,complete:false};
    send(exercise ? 'prism_exercise_start' : 'prism_activity_start',run.id,1);
  }
  function finish() {
    if (!run || run.complete) return;
    run.complete = true;
    send(run.exercise ? 'prism_exercise_complete' : 'prism_activity_complete',run.id,run.step);
  }
  function advance(step) {
    if (!run || run.complete || step === run.step || !Number.isInteger(step) || step < 1 || step > 20) return;
    run.step = step;
    send('prism_activity_step',run.id,step);
  }
  function view() {
    if (!frame) return;
    const [page,id,step] = screen();
    if (!validPrismScreen(page) || !validPrismEvent('page_view',id,step)) return;
    if (current?.page === page && current.id === id && current.step === step) return;
    const continuingTest = page === 'test' && current?.page === 'test' && step > 1 && !run?.complete;
    if (!continuingTest) leave();
    current = {page,id,step};
    send('page_view',id,step);
    if (page === 'lesson' || page === 'business-lesson' || (book && page === 'learn')) send('prism_framework_view',id);
    if (continuingTest) advance(step);
    else if (page === 'exercise' || page === 'business-practice' || (book && page === 'practice')) start(true);
    else if (['help','business-help','path','lab','agent','decide','test'].includes(page)) {
      start(false);
      if (step) advance(step);
    }
    if (page === 'test' && step === 3) finish();
  }
  function refresh() {
    view();
    if (current?.page === 'help') {
      const question = area.querySelector('.question-progress + .field textarea');
      if (question) advance(2 + Number(question.id.replace('help-answer-','')));
    }
  }
  function attach() {
    const sink = document.createElement('iframe');
    sink.className = 'prism-metrics';
    sink.setAttribute('aria-hidden','true');
    sink.tabIndex = -1;
    sink.title = 'Optional analytics';
    sink.referrerPolicy = 'no-referrer';
    sink.src = origin + base + 'metrics.html';
    sink.addEventListener('load', () => {
      if (frame !== sink || choice() !== 'granted') return;
      try {
        ready = sink.contentWindow.startPrismTag(surface);
        if (ready) for (const hit of queue.splice(0)) deliver(hit);
      } catch {}
    }, {once:true});
    frame = sink;
    document.body.append(sink);
    refresh();
    if (restored) { send('prism_resume','workbook'); restored=false; }
  }
  function detach() {
    try { frame?.contentWindow.disablePrismTag(); } catch {}
    frame?.remove();
    frame = current = run = null;
    ready = false;
    queue = [];
  }
  function ask() {
    const box = document.createElement('section');
    box.className = 'prism-consent';
    box.setAttribute('aria-label','Optional analytics');
    const title = document.createElement('strong');
    title.textContent = 'Help improve Prism';
    const message = document.createElement('p');
    message.textContent = 'Allow Google Analytics cookies to measure activity and progress across Lazo sites? Your answers stay out of analytics. ';
    const privacy = document.createElement('a');
    privacy.href = 'https://accounts.lazo.tools/privacy#analytics';
    privacy.target = '_blank';
    privacy.rel = 'noreferrer';
    privacy.textContent = 'Privacy choices';
    message.append(privacy);
    box.append(title,message);
    for (const [title, value] of [['Decline','denied'],['Accept','granted']]) {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = title;
      button.onclick = () => {
        if (choice() !== 'pending') return update();
        setCookie('lazo_ga_consent',value);
        store(consent,{choice:value,at:Date.now()});
        if (value === 'denied') {
          setCookie('lazo_analytics_optout','true');
          store('lazo.analytics-consent.v1',{choice:value,at:Date.now()});
        }
        box.remove(); prompt = null;
        if (choice() === 'granted') update();
      };
      box.append(button);
    }
    const header=document.querySelector('body > header');
    if (header) header.after(box);
    else document.body.prepend(box);
    prompt = box;
  }
  function update() {
    const state = editor && location.hash !== '#prism' ? 'denied' : choice();
    if (editor && location.hash !== '#prism') endEditor?.();
    if (state !== 'pending') { prompt?.remove(); prompt = null; }
    if (state !== 'granted' && frame) detach();
    if (state === 'pending' && !prompt) ask();
    if (state === 'granted' && !frame) attach();
  }

  if (editor) {
    window.addEventListener('hashchange',update);
    endEditor=observePrismEditor(document,send,() => !!frame && location.hash === '#prism');
  } else new MutationObserver(refresh).observe(area,{childList:true});
  if (!editor) document.addEventListener('click', e => {
    if (!run) return;
    if (book && current.page === 'decide' && e.target.closest('#copy:enabled')) return finish();
    if (!area.contains(e.target)) return;
    const button = e.target.closest('button');
    if (!button) return;
    const action = button.dataset.action, business = button.dataset.baAction;
    if (current.page === 'agent' && action === 'copy') return finish();
    if (book && current.page === 'decide' && button.matches('.actions .primary') &&
        area.querySelector('#question:not(:placeholder-shown)')) return finish();
    const before = area.firstElementChild, attempt = run;
    // Check that validation actually advanced the app. A rejected action
    // leaves the current screen intact. Revealing an example is not completion.
    // A native click can run microtasks between capture and the app's bubbling
    // listener. Check on the next task, after the validated render.
    setTimeout(() => {
      if (run !== attempt) return;
      if (action === 'helpAgent' && area.querySelector('.feedback')) finish();
      if (before === area.firstElementChild) return;
      if (action === 'check' || business === 'check' || action === 'labFinish' ||
          business === 'help' || action === 'pathSuggest') finish();
      if (action === 'labNext') advance(run.step+1);
      if (action === 'labBack') advance(run.step-1);
      if (business === 'reset' || action === 'labReset') {
        leave();
        start(business === 'reset');
      }
    }, 0);
  },true);
  if (book) area.addEventListener('toggle', e => {
    if (run?.exercise && e.target.open && e.target.matches('details.box') &&
        area.querySelector('#response:not(:placeholder-shown)')) finish();
  },true);
  window.addEventListener('pagehide',leave);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) update();
    else if (run && !run.complete) send('prism_activity_pause',run.id,run.step);
  });
  window.addEventListener('pageshow', update);
  window.addEventListener('focus', update);
  window.addEventListener('storage', e => {
    if (e.key === null || [consent,excluded,'lazo.analytics-consent.v1'].includes(e.key)) update();
  });
  update();
  return send;
}
