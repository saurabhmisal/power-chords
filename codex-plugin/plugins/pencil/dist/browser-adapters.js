/* DOM-only adapters. Account and stable-item discovery fail closed. No cookies,
 * hidden application state, network interception, compose text or OCR access. */
(() => {
  if(globalThis.PencilBrowserAdapters)return;
  const text=node=>node?.textContent?.trim()||'';
  const email=value=>String(value||'').match(/[A-Z0-9.!#$%&'*+\/=?^_`{|}~-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i)?.[0]?.toLowerCase()||null;
  const first=(root,selectors)=>root.querySelector(selectors);
  const attribute=(node,...names)=>names.map(k=>node?.getAttribute(k)).find(Boolean)||null;
  const date=value=>{const time=Date.parse(value||'');return Number.isFinite(time)&&time<Date.now()+300000?new Date(time).toISOString():null;};
  const messageText=node=>{const copy=node.cloneNode(true);copy.querySelectorAll('script,style,textarea,input,[hidden],[aria-hidden="true"],[contenteditable="true"],[role="textbox"]').forEach(n=>n.remove());return text(copy);};
  function atlassian(document,url,provider){
    const profile=first(document,'[data-testid="profile-button"], [data-test-id="profile-button"], [data-testid="atlassian-navigation--profile--trigger"], [data-testid="atlassian-navigation.ui.profile.profile-button"]');
    const menu=first(document,'[data-testid="profile-menu"], [data-test-id="profile-menu"], [data-testid="atlassian-navigation--profile--content"]');
    const account=attribute(profile,'data-account-id')||email(attribute(profile,'aria-label','title')||text(menu));
    if(!account)return {state:'account-unverified',detail:'Open the Atlassian account menu in the dedicated sign-in window so Pencil can identify this account.'};
    const tenant=url.hostname,items=[],links=[];
    let key,scope;
    if(provider==='jira'){
      const issue=url.pathname.match(/^\/browse\/([A-Z][A-Z0-9_]*-\d+)$/),project=url.pathname.match(/\/projects\/([A-Z][A-Z0-9_]*)(?:\/|$)/);
      const rendered=attribute(first(document,'[data-project-key]'),'data-project-key');
      key=issue?.[1].replace(/-\d+$/,'')||project?.[1]||rendered;
      if(!key||!/^([A-Z][A-Z0-9_]*)$/.test(key))return {state:'layout-unsupported',detail:'Open a Jira project or issue with an identifiable project key.'};
      scope=`project/${key}`;
      if(issue){
        const root=first(document,'[data-issue-id], #issue-content, [data-testid="issue.views.issue-details.issue-layout.container-left"]');
        const id=attribute(root,'data-issue-id'),summary=first(document,'[data-testid="issue.views.issue-base.foundation.summary.heading"], #summary-val, [data-testid="issue-summary"]'),body=first(document,'[data-testid="issue.views.field.rich-text.description"], #description-val, [data-testid="issue-description"]');
        if(!root||!id||!summary||!body)return {provider,account,tenant,scope,items:[],links:[],state:'layout-unsupported',detail:'The Jira issue ID and rendered description are not available in this layout.'};
        items.push({id,scope,account,tenant,title:`${issue[1]}: ${text(summary)}`,text:[text(summary),messageText(body)].filter(Boolean).join('\n\n'),url:`${url.origin}/browse/${issue[1]}`,author:text(first(root,'[data-testid="issue-reporter"]')),modifiedAt:date(attribute(first(root,'time[data-updated][datetime]'),'datetime')),fidelity:'snippet',adapter:'jira-dom-v1'});
        for(const comment of document.querySelectorAll('[data-comment-id]')){
          const body=first(comment,'[data-testid="comment-body"], .action-body, [data-renderer-start-pos]'),cid=attribute(comment,'data-comment-id');if(!body||!cid)continue;
          items.push({id:`comment:${cid}`,scope,account,tenant,title:`${issue[1]} · comment`,text:messageText(body),parent:id,url:`${url.origin}/browse/${issue[1]}?focusedCommentId=${encodeURIComponent(cid)}`,author:text(first(comment,'[data-testid="comment-author"], .action-details a')),createdAt:date(attribute(first(comment,'time[datetime]'),'datetime')),fidelity:'partial-thread',adapter:'jira-dom-v1'});
        }
      }
      for(const a of document.querySelectorAll('a[href]')){try{const u=new URL(a.getAttribute('href'),url);if(u.origin===url.origin&&new RegExp(`^/browse/${key}-[0-9]+$`).test(u.pathname))links.push(u.href);}catch{}}
    }else{
      const route=url.pathname.match(/^\/wiki\/spaces\/([^/]+)(?:\/pages(?:\/(\d+))?)?/);if(!route)return {state:'layout-unsupported',detail:'Open a Confluence space or a published page.'};
      key=decodeURIComponent(route[1]);scope=`space/${key}`;
      if(route[2]){
        const body=first(document,'#main-content, [data-testid="renderer-wrapper"], [data-testid="confluence-renderer"]'),heading=first(document,'#title-text, [data-testid="title-text"], h1');
        if(!body||!heading)return {provider,account,tenant,scope,items:[],links:[],state:'layout-unsupported',detail:'No supported published Confluence page body was rendered.'};
        items.push({id:route[2],scope,account,tenant,title:text(heading),text:messageText(body)||text(heading),url:`${url.origin}/wiki/spaces/${encodeURIComponent(key)}/pages/${route[2]}`,modifiedAt:date(attribute(first(document,'time[data-updated][datetime]'),'datetime')),fidelity:'partial-thread',adapter:'confluence-dom-v1'});
        for(const comment of document.querySelectorAll('[data-comment-id]')){const body=first(comment,'[data-testid="comment-body"], .comment-content');if(body)items.push({id:`${['footer','inline'].includes(attribute(comment,'data-comment-type'))?attribute(comment,'data-comment-type')+'-comment':'browser-comment'}:${attribute(comment,'data-comment-id')}`,scope,account,tenant,title:text(heading)+' · comment',text:messageText(body),parent:route[2],url:`${url.origin}/wiki/spaces/${encodeURIComponent(key)}/pages/${route[2]}?focusedCommentId=${encodeURIComponent(attribute(comment,'data-comment-id'))}`,fidelity:'partial-thread',adapter:'confluence-dom-v1'});}
      }
      for(const a of document.querySelectorAll('a[href]')){try{const u=new URL(a.getAttribute('href'),url),match=u.pathname.match(/^\/wiki\/spaces\/([^/]+)\/pages\/\d+(?:\/[^/]+)?\/?$/);if(u.origin===url.origin&&match&&decodeURIComponent(match[1])===key)links.push(u.href);}catch{}}
    }
    for(const a of document.querySelectorAll('a[rel="next"][href], a[aria-label="Next page"][href]')){try{const u=new URL(a.getAttribute('href'),url);if(u.origin===url.origin)links.push(u.href);}catch{}}
    return {provider,account,tenant,scope,items,links:[...new Set(links)].slice(0,1000),more:links.length>1000,state:items.length||links.length?'ready':'layout-unsupported',detail:'Rendered published content only. Collapsed comments, pagination, attachments and historical revisions may be missing.'};
  }
  function slack(document,url){
    const route=url.pathname.match(/^\/client\/([^/]+)\/([^/]+)/);
    if(!route)return {state:'layout-unsupported',detail:'Open a Slack channel or chat in the browser.'};
    const button=first(document,'[data-qa="user-button"], [data-qa="user_menu"], [data-qa="user-menu"], [data-current-user-id]');
    const account=attribute(button,'data-user-id','data-current-user-id')||attribute(first(button||document,'[data-user-id]'),'data-user-id');
    if(!account)return {state:'account-unverified',detail:'Open the Slack account menu so Pencil can identify the signed-in user.'};
    const tenant=route[1],scope=route[2],items=[];
    for(const node of document.querySelectorAll('[data-qa="message_container"], [data-qa="virtual-list-item"][data-item-key]')){
      const container=first(node,'[data-qa="message-text"], [data-qa="message-text-content"], .c-message_kit__text');if(!container)continue;
      const link=first(node,'a[data-ts], a[href*="/archives/"][href*="/p"]');
      let id=attribute(node,'data-ts','data-item-key')||attribute(link,'data-ts');
      if(!/^\d{10}\.\d{6}$/.test(id||'')){const match=link?.href?.match(/\/p(\d{10})(\d{6})/);id=match?`${match[1]}.${match[2]}`:null;}
      if(!id)continue;
      const body=messageText(container);if(!body)continue;
      const edited=first(node,'[data-edit-ts]');
      items.push({id,scope,account,tenant,text:body,author:text(first(node,'[data-qa="message_sender_name"], .c-message__sender_button')),
        url:`https://app.slack.com/client/${tenant}/${scope}?message_ts=${id}`,createdAt:new Date(Number(id)*1000).toISOString(),modifiedAt:edited?date(Number(edited.getAttribute('data-edit-ts'))*1000):null,fidelity:'full',adapter:'slack-dom-v1'});
    }
    return {provider:'slack',account,tenant,scope,items,state:items.length?'ready':'layout-unsupported',detail:items.length?'Loaded messages only. Unopened threads and offscreen history may be missing.':'No supported rendered Slack messages found.'};
  }
  function gmail(document,url){
    const profile=first(document,'a[aria-label*="Google Account"], a[aria-label*="Google account"], a[data-qa="account-profile"]');
    const account=email(attribute(profile,'aria-label','data-email')||text(profile));
    if(!account)return {state:'account-unverified',detail:'Open the Gmail account menu so Pencil can identify this mailbox.'};
    const tenant=account.split('@')[1],fragment=url.hash.slice(1).split('/')[0],scope={inbox:'INBOX',sent:'SENT',drafts:null,spam:'SPAM',trash:'TRASH',starred:'STARRED',all:'all'}[fragment]|| (fragment==='label'?`label/${decodeURIComponent(url.hash.slice(7).split('/')[0])}`:null);
    if(!scope)return {state:'layout-unsupported',detail:'Open a supported Gmail folder and an expanded message. Drafts are excluded.'};
    const items=[];
    for(const node of document.querySelectorAll('[data-legacy-message-id]')){
      const body=first(node,'.a3s, [data-qa="message-body"]'),id=node.getAttribute('data-legacy-message-id');
      if(!body||!id||!/^\w+$/.test(id))continue;
      const value=messageText(body);if(!value)continue;
      items.push({id,scope,account,tenant,text:value,title:text(first(document,'h2.hP, [data-thread-perm-id] h2'))||'Email',author:attribute(first(node,'.gD[email]'),'email')||'',url:`https://mail.google.com/mail/u/${encodeURIComponent(account)}/#${scope==='INBOX'?'inbox':'all'}/${id}`,createdAt:date(attribute(first(node,'.g3[title]'),'title')),fidelity:'full',adapter:'gmail-dom-v1'});
    }
    return {provider:'gmail',account,tenant,scope,items,state:items.length?'ready':'layout-unsupported',detail:items.length?'Expanded messages only. Collapsed messages and unopened threads are missing.':'Open an email with its message body expanded.'};
  }
  function microsoft(document,url,provider){
    const profile=first(document,'#O365_MainLink_Me, [data-tid="me-control-avatar-trigger"], [data-tid="me-control-account-name"], [data-automationid="meControl"], [data-account-email]');
    const account=email(attribute(profile,'data-account-email','aria-label','title')||text(profile));
    if(!account)return {state:'account-unverified',detail:'Open the Microsoft account menu so Pencil can identify this work account.'};
    const tenant=account.split('@')[1];let scope;
    if(provider==='outlook')scope=attribute(first(document,'[data-folder-id]'),'data-folder-id')||(url.pathname.match(/\/mail\/([^/]+)/)?.[1]||'inbox');
    else{const chat=attribute(first(document,'[data-chat-id]'),'data-chat-id')||url.searchParams.get('chatId')||url.pathname.match(/\/chat\/([^/]+)/)?.[1];const channel=attribute(first(document,'[data-channel-id][data-team-id]'),'data-channel-id'),team=attribute(first(document,'[data-channel-id][data-team-id]'),'data-team-id');scope=channel&&team?`channel/${team}/${channel}`:chat?`chat/${decodeURIComponent(chat)}`:null;}
    if(!scope)return {state:'layout-unsupported',detail:'Open a supported Teams chat or channel with an identifiable source.'};
    const items=[];
    const nodes=document.querySelectorAll(provider==='teams'?'[data-message-id], [data-tid="chat-pane-message"]':'[data-immutable-id], [data-message-id][data-itemid]');
    for(const node of nodes){
      const body=first(node,provider==='teams'?'[data-tid="chat-pane-message-content"], [data-tid="message-body"], .message-body':'[data-automationid="messageBody"], [role="document"], .allowTextSelection');
      if(!body)continue;
      const id=attribute(node,'data-immutable-id','data-message-id');if(!id)continue;
      const raw=messageText(body);if(!raw)continue;
      items.push({id:provider==='outlook'&&!node.hasAttribute('data-immutable-id')?`browser:${id}`:id,scope,account,tenant,text:raw,title:text(first(node,'[data-tid="message-subject"], [data-automationid="subject"]'))||raw.slice(0,80),author:text(first(node,'[data-tid="message-author-name"], [data-automationid="sender"]')),url:url.href,createdAt:date(attribute(first(node,'time[datetime]'),'datetime')),fidelity:'full',adapter:`${provider}-dom-v1`});
    }
    return {provider,account,tenant,scope,items,state:items.length?'ready':'layout-unsupported',detail:items.length?'Loaded message bodies only. Stable Outlook IDs may require API reconciliation.':'No supported message identities and bodies are visible in this layout.'};
  }
  function engineering(document,url,config){
    if(url.hostname!==config.tenant||!config.scope)return {state:'layout-unsupported',detail:'The engineering view is outside its selected site.'};
    const selectors=config.selectors||{},repo=['github','gitlab'].includes(config.provider);
    const defaults={github:'[data-testid="header-profile-button"], summary[aria-label="View profile and more"], [data-testid="user-menu-button"]',gitlab:'[data-testid="user-menu-toggle"], [data-testid="user-menu"], .header-user-dropdown-toggle'};
    let profile,root;try{profile=first(document,selectors.accountSelector||defaults[config.provider]||'[data-current-user], [data-account-email]');root=first(document,selectors.contentSelector||'main, [role="main"]');}catch{return {state:'layout-unsupported',detail:'The configured engineering read-view selectors are invalid.'};}
    const raw=selectors.accountAttribute?attribute(profile,selectors.accountAttribute):attribute(profile,'data-login','data-username','data-account-email','data-current-user')||attribute(first(profile||document,'img[alt^="@"]'),'alt')||attribute(profile,'aria-label','title')||text(profile);
    const account=email(raw)||String(raw||'').replace(/^@/,'').trim();
    if(!profile||!account)return {state:'account-unverified',detail:'Configure a rendered account control in the dedicated sign-in window. Pencil does not read session cookies or hidden app state.'};
    if(!root||root.matches('input,textarea,[hidden],[aria-hidden="true"],[contenteditable="true"],[role="textbox"]'))return {state:'layout-unsupported',detail:'No supported read-only engineering content is rendered.'};
    const body=messageText(root);if(!body)return {state:'layout-unsupported',detail:'The selected read view has no loaded text.'};
    if(/-----BEGIN (?:\w+ )?PRIVATE KEY-----|\b(?:AKIA[0-9A-Z]{16}|gh[pousr]_[A-Za-z0-9]{25,}|xox[baprs]-[\w-]{20,})/.test(body))return {state:'layout-unsupported',detail:'This view contains credential-like material and was not captured.'};
    let title=document.title||config.provider,links=[];try{if(selectors.titleSelector)title=text(first(document,selectors.titleSelector))||title;for(const a of root.querySelectorAll(selectors.linkSelector||'a[href]')){const href=a.getAttribute('href');if(!href)continue;try{const u=new URL(href,url);if(u.protocol==='https:'&&u.origin===url.origin&&!u.username&&!u.password)links.push(u.href);}catch{}}}catch{return {state:'layout-unsupported',detail:'A configured read-view selector is invalid.'};}
    const repository=repo?config.scope.slice(5):null,kind=repo?(/\/(pull|merge_requests)\//.test(url.pathname)?'change':/\/issues\//.test(url.pathname)?'issue':/\/(actions|pipelines)\//.test(url.pathname)?'pipeline':'document'):config.provider==='drawio'?'diagram':['mixpanel','metabase','tableau'].includes(config.provider)?'dashboard':'document';
    const context={kind,...(repository?{repository}:{}),links:[]};
    return {provider:config.provider,account,tenant:config.tenant,scope:config.scope,state:'ready',items:[{id:'browser:'+url.href,scope:config.scope,account,tenant:config.tenant,title,text:body,url:url.href,modifiedAt:new Date().toISOString(),fidelity:'snippet',adapter:'engineering-dom-v1',context}],links:[...new Set(links)].slice(0,1000),more:links.length>1000,detail:'Selected rendered text only. Charts, canvas-only content, hidden code, collapsed comments and other views may be missing.'};
  }
  function capture(document,location,configuration){
    const url=new URL(location.href||location);
    if(url.protocol!=='https:')return {state:'layout-unsupported',detail:'Open a supported work app over HTTPS.'};
    let result;
    if(configuration?.provider)result=engineering(document,url,configuration);
    else if(url.hostname==='app.slack.com')result=slack(document,url);
    else if(url.hostname==='mail.google.com')result=gmail(document,url);
    else if(['outlook.office.com','outlook.office365.com','outlook.live.com'].includes(url.hostname))result=microsoft(document,url,'outlook');
    else if(['teams.microsoft.com','teams.cloud.microsoft'].includes(url.hostname))result=microsoft(document,url,'teams');
    else if(/^[a-z0-9][a-z0-9-]*\.atlassian\.net$/.test(url.hostname))result=atlassian(document,url,url.pathname.startsWith('/wiki/')?'confluence':'jira');
    else return {state:'layout-unsupported',detail:'This website is not a supported Pencil source.'};
    if(result.items?.length>100)return {...result,items:result.items.slice(0,1000),state:'ready',detail:'Capturing loaded messages in batches. More history may require traversal.',more:result.items.length>1000};
    return result;
  }
  globalThis.PencilBrowserAdapters={capture};
})();
