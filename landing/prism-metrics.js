// Runs in an empty document. There are no answers, forms, deep links or navigation
// history here for the Google tag to observe. Only the host can start the tag.
(() => {
  'use strict';
  const origin = 'https://powerchords.lazo.tools';
  const base = origin + '/workflows/prism/';
  if (location.href !== base + 'metrics.html' || parent === window) return;
  const measurement = 'GA4_MEASUREMENT_ID';
  const pages = {
    worksheet: ['learn.html', 'Prism learning'],
    workbook: ['Prism.html', 'Prism workbook'],
    editor: ['/editor.html#prism', 'Prism editor']
  };
  let surface, page;
  window.dataLayer = [];
  function gtag() { window.dataLayer.push(arguments); }
  function allowed() {
    if (navigator.globalPrivacyControl || navigator.doNotTrack === '1' || window.doNotTrack === '1') return false;
    try {
      const flags = document.cookie.split(/;\s*/);
      return flags.filter(x => x.startsWith('lazo_ga_consent=')).length === 1 &&
        flags.includes('lazo_ga_consent=granted') &&
        !flags.includes('lazo_analytics_excluded=true') && !flags.includes('lazo_analytics_optout=true');
    } catch { return false; }
  }
  window.startPrismTag = name => {
    if (surface || !Object.hasOwn(pages, name) || !allowed()) return false;
    surface = name;
    page = {page_location:new URL(pages[name][0],base).href, page_title:pages[name][1], page_referrer:''};
    gtag('consent','default',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
    gtag('js',new Date());
    gtag('config',measurement,{...page, cookie_domain:'lazo.tools', ignore_referrer:true,
      send_page_view:false, allow_google_signals:false, allow_ad_personalization_signals:false});
    const tag = document.createElement('script');
    tag.async = true;
    tag.referrerPolicy = 'no-referrer';
    tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + measurement;
    document.head.append(tag);
    return true;
  };
  window.prismHit = (event, screen, activity, step) => {
    if (!surface || !allowed() || !validPrismScreen(screen) || !validPrismEvent(event, activity, step)) return;
    if (event === 'page_view') page.page_title = pages[surface][1] + ' / ' + screen +
      (activity !== screen ? ' / ' + activity : '') + (screen === 'test' ? ' / ' + step : '');
    gtag('event',event,{...page, send_to:measurement, product:'power-chords', prism_screen:screen,
      prism_surface:surface, activity_id:activity, activity_step:step});
  };
  window.disablePrismTag = () => {
    window['ga-disable-' + measurement] = true;
    surface = null;
    gtag('consent','update',{analytics_storage:'denied'});
  };
})();
