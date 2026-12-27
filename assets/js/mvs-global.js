(function () {
  'use strict';
  const script = document.currentScript;
  const root = new URL('../../', script.src);
  const url = p => new URL(p, root).href;
  const themeKey = 'mvs-universe-theme';
  const systemTheme = () => window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  let savedTheme = '';
  try { savedTheme = localStorage.getItem(themeKey) || ''; } catch (_) {}
  let theme = savedTheme === 'light' || savedTheme === 'dark' ? savedTheme : systemTheme();
  document.documentElement.setAttribute('data-theme', theme);
  function refreshThemeButtons() {
    document.querySelectorAll('[data-theme-toggle]').forEach(button => {
      const next = theme === 'dark' ? 'light' : 'dark';
      button.innerHTML = next === 'light' ? '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2"/></svg>' : '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 15.5A8.5 8.5 0 0 1 8.5 4a8.5 8.5 0 1 0 11.5 11.5Z"/></svg>';
      button.setAttribute('aria-label', next === 'light' ? 'Switch to light mode' : 'Switch to dark mode');
      button.setAttribute('title', next === 'light' ? 'Switch to light mode' : 'Switch to dark mode');
      button.setAttribute('aria-pressed', String(theme === 'dark'));
    });
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.setAttribute('content', theme === 'dark' ? '#090d1b' : '#f7f6f2');
  }
  function setTheme(next, persist) {
    theme = next === 'dark' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', theme);
    if (persist) {
      try { localStorage.setItem(themeKey, theme); } catch (_) {}
    }
    refreshThemeButtons();
    window.dispatchEvent(new CustomEvent('mvs-theme-change', {detail:{theme}}));
  }
  const themeMedia = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  if (themeMedia && themeMedia.addEventListener) themeMedia.addEventListener('change', () => {
    let manual = '';
    try { manual = localStorage.getItem(themeKey) || ''; } catch (_) {}
    if (manual !== 'light' && manual !== 'dark') setTheme(systemTheme(), false);
  });
  let installPrompt = null;
  const appBase = new URL('../../', document.currentScript.src);
  const installed = () => window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => navigator.serviceWorker.register(new URL('sw.js', appBase).href, {scope: appBase.pathname}).catch(() => {}));
  }
  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault();
    installPrompt = event;
    const button = document.getElementById('mvs-install');
    if (button && !installed()) button.hidden = false;
  });
  window.addEventListener('appinstalled', () => {
    installPrompt = null;
    const button = document.getElementById('mvs-install');
    if (button) button.hidden = true;
  });
  const langKey = 'mvs-universe-language';
  let lang = 'te';
  try { lang = localStorage.getItem(langKey) === 'en' ? 'en' : 'te'; } catch (_) {}
  const text = (te, en) => lang === 'te' ? te : en;
  const spaces = [
    {id:'writings',slug:'gi-writings',te:'GI Writings Space',en:'GI Writings Space',descTe:'భావాలు, కవిత్వం, కథలు మరియు ఆలోచనల ప్రపంచం.',descEn:'A world of emotions, poetry, stories and ideas.',href:'worlds/gi-writings/index.html',image:'gi-writings-space.webp',elementTe:'భూమి',elementEn:'Earth',symbol:'◉'},
    {id:'devotional',slug:'gi-devotional',te:'GI Devotional Space',en:'GI Devotional Space',descTe:'ఆధ్యాత్మికత, భక్తి, సంప్రదాయాలు మరియు సంస్కృతి.',descEn:'Spirituality, devotion, traditions and culture.',href:'worlds/gi-devotional/index.html',image:'gi-devotional-space.webp',elementTe:'జలం',elementEn:'Water',symbol:'≈'},
    {id:'education',slug:'gi-education',te:'GI Education Space',en:'GI Education Space',descTe:'విద్య, జ్ఞానం, నైపుణ్యాలు మరియు అన్వేషణ.',descEn:'Education, knowledge, skills and discovery.',href:'worlds/gi-education/index.html',image:'gi-education-space.webp',elementTe:'అగ్ని',elementEn:'Fire',symbol:'✦'},
    {id:'digital',slug:'gi-digital',te:'GI Digital Space',en:'GI Digital Space',descTe:'సాంకేతికత, డిజిటల్ ఆలోచనలు మరియు సృజనాత్మక పరిష్కారాలు.',descEn:'Technology, digital ideas and creative solutions.',href:'worlds/gi-digital/index.html',image:'gi-digital-space.webp',elementTe:'వాయువు',elementEn:'Air',symbol:'〰'},
    {id:'creative',slug:'gi-space',te:'GI Creative Space',en:'GI Creative Space',descTe:'ఊహాశక్తి, కొత్త ఆవిష్కరణలు మరియు అవకాశాలు.',descEn:'Imagination, new ideas and limitless possibilities.',href:'worlds/gi-space/index.html',image:'gi-creative-space.webp',elementTe:'ఆకాశం',elementEn:'Ether',symbol:'✧'}
  ];
  const currentSpace = spaces.find(s => location.pathname.toLowerCase().includes('/' + s.slug + '/')) || null;
  const profileKey = 'mvs-godarodu-profile';
  let visitor = {name:'', address:'', gender:'', age:''}, stage = 'closed', welcomed = false;
  try { const stored = JSON.parse(localStorage.getItem(profileKey) || 'null'); if (stored && stored.confirmed === true) visitor = stored; } catch (_) {}
  function saveProfile() { try { localStorage.setItem(profileKey, JSON.stringify(visitor)); } catch (_) {} }
  function addressName() { return visitor.address || visitor.name || ''; }
  function greet() { return text('నమస్కారమండీ','Namaskaram'); }

  function cosmicLogo(id) {
    const sparkHalo = id === "header" ? "#ffffff" : "#ffcf50";
    const sparkCore = id === "header" ? "#ffffff" : "#fff1a5";
    return `<span class="mvs-cosmic-logo" aria-hidden="true">
      <svg viewBox="0 0 220 170" focusable="false">
        <defs>
          <radialGradient id="mvs-planet-${id}" cx="28%" cy="22%" r="85%"><stop stop-color="#9278d3"/><stop offset=".48" stop-color="#483274"/><stop offset="1" stop-color="#1c1238"/></radialGradient>
          <linearGradient id="mvs-gold-${id}"><stop stop-color="#b78020"/><stop offset=".45" stop-color="#ffe58b"/><stop offset=".75" stop-color="#f6bc39"/><stop offset="1" stop-color="#b78020"/></linearGradient>
        </defs>
        <g transform="translate(110 80) rotate(-23)">
          <g class="mvs-cosmic-orbit">
            <ellipse rx="96" ry="32" fill="none" stroke="url(#mvs-gold-${id})" stroke-width="3"/>
          </g>
        </g>
        <g transform="translate(110 80) rotate(-23)"><g class="mvs-cosmic-spark"><animate attributeName="opacity" values="0;1;0" keyTimes="0;0.5;1" calcMode="discrete" dur="6s" repeatCount="indefinite"/><circle r="8" fill="${sparkHalo}" opacity=".25"/><circle r="4" fill="${sparkCore}"/><animateMotion dur="6s" repeatCount="indefinite" path="M96 0 A96 32 0 1 1 -96 0 A96 32 0 1 1 96 0"/></g></g>
        <circle cx="110" cy="80" r="60" fill="url(#mvs-planet-${id})" stroke="#ac91e6" stroke-width="1.5"/>
        <text x="110" y="94" text-anchor="middle" font-family="Arial,sans-serif" font-size="42" font-weight="800" fill="#fff">MVS</text>
        <g transform="translate(110 80) rotate(-23)">
          <path d="M-96 0 A96 32 0 0 0 96 0" fill="none" stroke="url(#mvs-gold-${id})" stroke-width="3.5" stroke-linecap="round"/>
          <g class="mvs-cosmic-spark"><animate attributeName="opacity" values="1;0;1" keyTimes="0;0.5;1" calcMode="discrete" dur="6s" repeatCount="indefinite"/><circle r="8" fill="${sparkHalo}" opacity=".25"/><circle r="4" fill="${sparkCore}"/><animateMotion dur="6s" repeatCount="indefinite" path="M96 0 A96 32 0 1 1 -96 0 A96 32 0 1 1 96 0"/></g>
        </g>
      </svg><span class="mvs-cosmic-word">UNIVERSE<span class="mvs-cosmic-tag" data-te="మనం · విశ్వం · సూక్ష్మం" data-en="Manam · Vishwam · Sookshmam">మనం · విశ్వం · సూక్ష్మం</span></span></span>`;
  }

  const header = document.createElement('header');
  header.className = 'mvs-global-header';
  header.innerHTML =
    '<a class="mvs-brand" href="' + url('index.html') + '" aria-label="MVS Universe home">' + cosmicLogo('header') + '</a>' +
    '<nav class="mvs-nav" id="mvs-nav" aria-label="Main navigation">' +
      '<a href="' + url('index.html') + '" data-mvs="universe"></a>' +
      '<a href="' + url('index.html') + '#meetho-maa-maata" data-mvs="words"></a>' +
      '<div class="mvs-dropdown" id="mvs-dropdown"><button type="button" aria-expanded="false"></button><div class="mvs-dropdown-menu" aria-label="Our five spaces">' +
        spaces.map(s => '<a class="mvs-space-menu-card" href="' + url(s.href) + '"><img src="' + url('assets/images/' + s.image) + '" alt="" loading="lazy"><span class="mvs-space-menu-copy"><strong>' + s.te + '</strong><small>' + s.elementTe + ' · ' + s.descTe + '</small></span></a>').join('') +
      '</div></div>' +
      '<a href="' + url('pages/about.html') + '" data-mvs="about"></a><a href="' + url('pages/contact.html') + '" data-mvs="contact"></a>' +
    '</nav><div class="mvs-header-actions"><button class="mvs-install" id="mvs-install" type="button" hidden><svg class="mvs-install-icon" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/></svg><span>Install App</span></button><button class="mvs-theme-toggle" type="button" data-theme-toggle aria-label="Switch colour theme"></button><button class="mvs-language" id="mvs-language" type="button"></button><button class="mvs-menu-button" id="mvs-menu" type="button" aria-expanded="false" aria-label="Open navigation">☰</button></div>';
  const brandGroup = document.createElement('div');
  brandGroup.className = 'mvs-brand-group';
  header.insertBefore(brandGroup, header.firstChild);
  brandGroup.append(header.querySelector('.mvs-brand'), header.querySelector('#mvs-install'));
  header.querySelector('#mvs-menu').innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>';
  document.body.insertBefore(header, document.body.firstChild);
  document.body.classList.add('mvs-hide-old-nav');
  const oldHeader = Array.from(document.body.children).find(el => el.tagName === 'HEADER' && !el.classList.contains('mvs-global-header'));
  if (oldHeader) {
    oldHeader.classList.add('mvs-original-header');
    if (!oldHeader.querySelector('.hero')) oldHeader.hidden = true;
  }

  const footer = document.createElement('footer');
  footer.className = 'mvs-global-footer';
  footer.innerHTML =
    '<div class="mvs-footer-grid"><section><h3>MVS UNIVERSE</h3><p class="mvs-footer-tagline"></p><p class="mvs-footer-description"></p></section>' +
    '<section><h4 class="mvs-footer-spaces-title"></h4><div class="mvs-footer-links mvs-footer-spaces">' +
    spaces.map(s => '<a href="' + url(s.href) + '">' + s.te + '</a>').join('') +
    '</div></section><section><h4 class="mvs-footer-quick-title"></h4><div class="mvs-footer-links">' +
    '<a href="' + url('index.html') + '" data-footer="universe"></a><a href="' + url('pages/about.html') + '" data-footer="about"></a><a href="' + url('pages/contact.html') + '" data-footer="contact"></a><a href="' + url('index.html') + '#meetho-maa-maata" data-footer="words"></a>' +
    '</div></section></div><div class="mvs-footer-bottom"><span>© ' + new Date().getFullYear() + ' MVS UNIVERSE</span><span>A work by Godavari Creative Space</span></div>';
  document.body.appendChild(footer);

  const launcher = document.createElement('button');
  launcher.className = 'mvs-godarodu-launch';
  launcher.type = 'button';
  launcher.innerHTML = "<span class=\"mvs-godarodu-avatar\" aria-hidden=\"true\"><svg viewBox=\"0 0 72 72\"><defs><radialGradient id=\"godarodu-planet\" cx=\"30%\" cy=\"22%\" r=\"85%\"><stop stop-color=\"#b795ed\"/><stop offset=\".6\" stop-color=\"#6941a3\"/><stop offset=\"1\" stop-color=\"#30204f\"/></radialGradient></defs><g transform=\"translate(36 36) rotate(-25)\"><ellipse rx=\"33\" ry=\"12\" fill=\"none\" stroke=\"#e8bd68\" stroke-width=\"2.2\"/></g><g transform=\"translate(36 36) rotate(-25)\"><g class=\"mvs-godarodu-spark\"><animate attributeName=\"opacity\" values=\"0;1;0\" keyTimes=\"0;0.5;1\" calcMode=\"discrete\" dur=\"4s\" repeatCount=\"indefinite\"/><circle r=\"6\" fill=\"#fff\" opacity=\".24\"/><circle r=\"3.1\" fill=\"#fff\" stroke=\"#e8bd68\" stroke-width=\".7\"/><animateMotion dur=\"4s\" repeatCount=\"indefinite\" path=\"M33 0 A33 12 0 1 1 -33 0 A33 12 0 1 1 33 0\"/></g></g><circle cx=\"36\" cy=\"36\" r=\"25\" fill=\"url(#godarodu-planet)\" stroke=\"#b795ed\" stroke-width=\"1\"/><g transform=\"translate(36 36) rotate(-25)\"><path d=\"M-33 0 A33 12 0 0 0 33 0\" fill=\"none\" stroke=\"#e8bd68\" stroke-width=\"2.2\"/><g class=\"mvs-godarodu-spark\"><animate attributeName=\"opacity\" values=\"1;0;1\" keyTimes=\"0;0.5;1\" calcMode=\"discrete\" dur=\"4s\" repeatCount=\"indefinite\"/><circle r=\"6\" fill=\"#fff\" opacity=\".24\"/><circle r=\"3.1\" fill=\"#fff\" stroke=\"#e8bd68\" stroke-width=\".7\"/><animateMotion dur=\"4s\" repeatCount=\"indefinite\" path=\"M33 0 A33 12 0 1 1 -33 0 A33 12 0 1 1 33 0\"/></g></g><text x=\"36\" y=\"39\" text-anchor=\"middle\" fill=\"#fff3d3\" font-family=\"Noto Sans Telugu, Nirmala UI, sans-serif\" font-size=\"10\" font-weight=\"700\" data-godarodu-word>గోదారోడు</text></svg></span><span class=\"mvs-launch-label\">గోదారోడు</span>";
  function updateGodaroduWord() { const word = launcher.querySelector('[data-godarodu-word]'); if (word) { word.textContent = text('గోదారోడు','Godarodu'); word.setAttribute('font-size', lang === 'te' ? '10' : '10'); } }
  updateGodaroduWord();
  window.addEventListener('mvs-language-change', updateGodaroduWord);
  launcher.setAttribute('aria-label', 'Open Godarodu chat');
  document.body.appendChild(launcher);

  const overlay = document.createElement('div');
  overlay.className = 'mvs-chat-overlay';
  overlay.hidden = true;
  overlay.innerHTML =
    '<section class="mvs-chat-window" role="dialog" aria-modal="true" aria-label="Godarodu chat">' +
      '<header class="mvs-chat-head"><span class="mvs-godarodu-avatar">గో</span><div class="mvs-chat-head-copy"><strong>గోదారోడు</strong><span class="mvs-flow-signature" aria-hidden="true"><svg viewBox="0 0 180 26" focusable="false"><defs><linearGradient id="mvs-flow-gold"><stop stop-color="#caa158" stop-opacity="0"/><stop offset=".3" stop-color="#f3d18a"/><stop offset=".7" stop-color="#e4b665"/><stop offset="1" stop-color="#caa158" stop-opacity="0"/></linearGradient></defs><path class="mvs-flow-gold" d="M2 10 Q23 0 45 10 T89 10 T133 10 T178 10" fill="none" stroke="url(#mvs-flow-gold)" stroke-width="2.2"/><path class="mvs-flow-purple" d="M12 18 Q32 8 52 18 T92 18 T132 18 T172 18" fill="none" stroke="#a786e1" stroke-width="1.6"/><circle class="mvs-flow-light" cx="0" cy="0" r="2.5" fill="#fff0be"/></svg></span><small></small></div>' +
      '<button type="button" data-chat-restart title="Restart" aria-label="Restart">↻</button><button type="button" data-chat-minimize aria-label="Minimize chat">—</button><button type="button" data-chat-close aria-label="Close chat">×</button></header>' +
      '<div class="mvs-chat-tabs"><button type="button" data-chat-profile></button><button type="button" data-chat-conversation></button></div><div class="mvs-chat-messages" id="mvs-chat-messages" aria-live="polite"></div><div class="mvs-chat-choices" id="mvs-chat-choices"></div>' +
      '<form class="mvs-chat-form" id="mvs-chat-form"><input id="mvs-chat-input" autocomplete="off" maxlength="160"><button type="submit" aria-label="Send">➤</button></form></section>';
  document.body.appendChild(overlay);
  const messages = overlay.querySelector('#mvs-chat-messages');
  const choices = overlay.querySelector('#mvs-chat-choices');
  const input = overlay.querySelector('#mvs-chat-input');

  const profileTab = overlay.querySelector('[data-chat-profile]');
  const conversationTab = overlay.querySelector('[data-chat-conversation]');
  const profilePanel = document.createElement('div');
  profilePanel.className = 'mvs-profile-panel';
  profilePanel.hidden = true;
  messages.parentNode.insertBefore(profilePanel, messages);
  let profileMode = false;
  function tabLabels() {
    profileTab.textContent = text('మీ పరిచయం','My Profile');
    conversationTab.textContent = text('మన మాటలు','Our Conversation');
    profileTab.setAttribute('aria-pressed', String(profileMode));
    conversationTab.setAttribute('aria-pressed', String(!profileMode));
  }
  function showConversation() {
    profileMode = false; profilePanel.hidden = true; messages.hidden = false; choices.hidden = false;
    overlay.querySelector('#mvs-chat-form').hidden = false;
    tabLabels(); messages.scrollTop = messages.scrollHeight;
  }
  function showProfile() {
    profileMode = true; messages.hidden = true; choices.hidden = true;
    overlay.querySelector('#mvs-chat-form').hidden = true; profilePanel.hidden = false;
    profilePanel.replaceChildren();
    const title = document.createElement('h3'); title.textContent = text('మీ పరిచయం','My Profile'); profilePanel.appendChild(title);
    const fields = {};
    function field(key, label, options) {
      const wrap = document.createElement('label'); wrap.textContent = label;
      const el = document.createElement(options ? 'select' : 'input');
      if (options) options.forEach(([v, label]) => {
        const opt = document.createElement('option'); opt.value=v; opt.textContent=label; el.appendChild(opt);
      });
      else { el.type='text'; el.maxLength=60; }
      el.value = visitor[key] || (options ? 'skip' : '');
      wrap.appendChild(el); profilePanel.appendChild(wrap); fields[key]=el;
    }
    field('name',text('పేరు','Name'));
    field('gender',text('లింగం','Gender'),[['skip',text('చెప్పదలచుకోలేదు','Prefer not to say')],['male',text('పురుషుడు','Male')],['female',text('స్త్రీ','Female')],['other',text('ఇతరులు','Other')]]);
    field('age',text('వయో వర్గం','Age group'),[['skip',text('చెప్పదలచుకోలేదు','Prefer not to say')],...['0–5','6–12','13–17','18–25','26–35','36–45','46–59','60–74','75+'].map(v=>[v,v])]);
    field('address',text('మీకు నచ్చిన పిలుపు','Preferred form of address'));
    const note = document.createElement('p'); note.textContent = text('సేవ్ చేస్తే ఈ పరికరంలోనే గుర్తుంచుకుంటాను.','If saved, this profile stays on this device.'); profilePanel.appendChild(note);
    const save = document.createElement('button'); save.type='button'; save.textContent=text('మార్పులు సేవ్ చేయండి','Save changes');
    save.onclick=()=>{
      visitor={...visitor,name:fields.name.value.trim(),gender:fields.gender.value,age:fields.age.value,address:fields.address.value.trim(),confirmed:true};
      saveProfile(); showConversation();
      if(stage !== 'menu') {stage='menu'; welcomed=true; menu();}
      bubble(text('మీ పరిచయం సేవ్ అయిందండీ.','Your profile has been saved.'));
    };
    profilePanel.appendChild(save);
    const back = document.createElement('button'); back.type='button'; back.textContent=text('మన మాటలు','Our Conversation'); back.onclick=showConversation; profilePanel.appendChild(back);
    tabLabels();
  }
  profileTab.addEventListener('click', showProfile);
  conversationTab.addEventListener('click', showConversation);
  tabLabels();
  function bubble(value, who, html) {
    const node = document.createElement('div');
    node.className = 'mvs-chat-bubble ' + (who || 'bot');
    if (html) node.innerHTML = value; else node.textContent = value;
    messages.appendChild(node);
    messages.scrollTop = messages.scrollHeight;
  }
  function replies(items, fn) {
    choices.innerHTML = '';
    items.forEach(item => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'mvs-chat-choice';
      button.textContent = item.label;
      button.addEventListener('click', () => {
        choices.innerHTML = '';
        bubble(item.label, 'user');
        fn(item.value);
      });
      choices.appendChild(button);
    });
  }
  const topics = [
    ['about','మా గురించి చెప్పండి','Tell me about MVS Universe'],
    ['writings','GI Writings గురించి చెప్పండి','Tell me about GI Writings'],
    ['devotional','GI Devotional గురించి చెప్పండి','Tell me about GI Devotional'],
    ['digital','GI Digital సేవలు ఏమిటి?','What does GI Digital offer?'],
    ['education','GI Education గురించి చెప్పండి','Tell me about GI Education'],
    ['creative','GI Creative Space అంటే ఏమిటి?','What is GI Creative Space?'],
    ['contact','సంప్రదించడం ఎలా?','How can I get in touch?']
  ];
  function menu() {
    stage = 'menu';
    if (!welcomed) {
      if (currentSpace) {
        bubble(text('మీరు ప్రస్తుతం ', 'You are currently exploring ') + currentSpace.te + text(' లో ఉన్నారు. ఇది పంచభూతాల్లో ', '. Its Panchabhuta element is ') + (lang === 'te' ? currentSpace.elementTe : currentSpace.elementEn) + text(' తత్వాన్ని ప్రతిబింబిస్తుంది. ఈ Space గురించి తెలుసుకోవాలా, లేక మరో ప్రపంచాన్ని అన్వేషించాలా?', '. Would you like to explore this Space or discover another one?'));
      } else {
        bubble(text('చాలా సంతోషం', 'Lovely') + (visitor.name ? ' ' + visitor.name : '') + text('! రండి, మీకు ఏ విషయంలో సహాయం కావాలి?', '! How may I help you today?'));
      }
      welcomed = true;
    }
    const list = topics.slice();
    if (currentSpace) list.unshift(['current', currentSpace.te + ' గురించి చెప్పండి', 'Tell me about ' + currentSpace.en]);
    replies(list.map(x => ({value:x[0],label:text(x[1],x[2])})), answer);
  }
  const data = {
    about:{te:'MVS Universe అనేది రచన, ఆధ్యాత్మికత, విద్య, డిజిటల్ ఆలోచనలు, సృజనాత్మకత — ఈ ఐదు విభిన్న ప్రయాణాలను ఒకే వేదికపై కలిపే ఆలోచనా ప్రపంచం.',en:'MVS Universe brings five journeys together: writing, devotion, education, digital ideas and creativity.',href:'index.html'},
    writings:{te:spaces[0].descTe+' కవితలు, కథలు, జ్ఞాపకాలు, అనుభవాలు, మనసులో మిగిలే మాటలకు ఇక్కడ చోటుంది.',en:spaces[0].descEn+' Discover poems, stories, memories and reflections that stay with you.',href:spaces[0].href},
    devotional:{te:spaces[1].descTe+' పవిత్ర స్థలాలు, సంప్రదాయాలు, ఆధ్యాత్మిక కథలు, సాంస్కృతిక వారసత్వాన్ని తెలుసుకునే ప్రయాణం.',en:spaces[1].descEn+' Explore sacred places, traditions, spiritual stories and cultural heritage.',href:spaces[1].href},
    digital:{te:spaces[3].descTe+' వెబ్‌సైట్లు, డిజిటల్ ప్రచారం, కంటెంట్, అప్లికేషన్లు మరియు సాంకేతిక పరిష్కారాలను ఇక్కడ చూడవచ్చు.',en:spaces[3].descEn+' Explore websites, digital campaigns, content, applications and technology-led solutions.',href:spaces[3].href},
    education:{te:spaces[2].descTe+' నేర్చుకోవడం, జ్ఞానాన్ని పంచుకోవడం, నైపుణ్యాలను పెంపొందించుకోవడం ఈ Space లక్ష్యం.',en:spaces[2].descEn+' A space for learning, sharing knowledge and developing skills.',href:spaces[2].href},
    creative:{te:spaces[4].descTe+' కొత్త ఆలోచనలు, ప్రయోగాలు, అభిరుచులు, సృజనాత్మక అనుభవాలకు ఇది వేదిక.',en:spaces[4].descEn+' A place for new ideas, experiments, interests and creative experiences.',href:spaces[4].href},
    contact:{te:'MVS Universe గురించి మీ అభిప్రాయం లేదా సందేశాన్ని పంపాలనుకుంటే Contact పేజీని సందర్శించండి.',en:'To share feedback or send a message about MVS Universe, visit the Contact page.',href:'pages/contact.html'}
  };
  let lastTopic = null;
  function answer(id) {
    if (id === 'current' && currentSpace) id = currentSpace.id;
    const item = data[id];
    if (item) lastTopic = id;
    if (!item) { menu(); return; }
    const link = '<br><br><a href="' + url(item.href) + '">' + text('మరింత తెలుసుకోవడానికి ఇక్కడికి వెళ్లండి →','Explore this page →') + '</a>';
    bubble((lang === 'te' ? item.te : item.en) + link, 'bot', true);
    replies([
      {value:'menu',label:text('ఇంకా విషయాలు చూడండి','Explore more topics')},
      {value:'open',label:text('ఈ పేజీని తెరవండి','Open this page')}
    ], value => {
      if (value === 'menu') menu();
      else location.href = url(item.href);
    });
  }
  const choice = (label,value) => ({label,value});
  function genderStep() {
    stage = 'gender';
    bubble(text('మిమ్మల్ని మీరు ఎలా పరిచయం చేసుకోవాలనుకుంటున్నారండీ?', 'How would you like to identify?'));
    replies([choice(text('పురుషుడు','Male'),'male'),choice(text('స్త్రీ','Female'),'female'),choice(text('ఇతరులు','Other'),'other'),choice(text('చెప్పదలచుకోలేదు','Prefer not to say'),'skip')], v => {visitor.gender=v; if(visitor._ageAfterGender){visitor._ageAfterGender=false;nameStep();} else ageStep();});
  }
  function ageStep() {
    stage = 'age';
    bubble(text('ధన్యవాదాలండీ! మీ వయో వర్గం ఎంచుకుంటారా?','Thank you! Would you like to share your age group?'));
    replies(['0–5','6–12','13–17','18–25','26–35','36–45','46–59','60–74','75+'].map(v=>choice(v,v)).concat([choice(text('చెప్పదలచుకోలేదు','Prefer not to say'),'skip')]),v=>{visitor.age=v; if(visitor._ageAfterGender){visitor._ageAfterGender=false;nameStep();} else {visitor._ageAfterGender=true;genderStep();}});
  }
  function nameStep() {
    stage = 'name-input';
    bubble(text('మీ పేరు తెలుసుకోవచ్చా అండీ?','May I know your name?'));
    replies([choice(text('పేరు చెప్పకుండా కొనసాగండి','Continue without a name'),'skip')],()=>{visitor.name=''; salutation();});
    input.focus();
  }
  function salutation() {
    stage = 'address';
    const n = visitor.name;
    bubble(text('మిమ్మల్ని ఎలా పిలిస్తే బాగుంటుందండీ?','How would you like me to address you?'));
    const options = n ? [choice(n,n),choice(n+' గారు',n+' గారు'),choice('శ్రీ '+n,'శ్రీ '+n),choice('శ్రీమతి '+n,'శ్రీమతి '+n),choice(n+' సర్',n+' సర్'),choice(n+' మేడమ్',n+' మేడమ్')] : [];
    options.push(choice(text('నా సొంత పిలుపు','My own form of address'),'custom'),choice(text('పిలుపు లేకుండా కొనసాగండి','Continue without a title'),'skip'));
    replies(options.map(o=>lang==='en' && n && o.value!=='custom' && o.value!=='skip' ? choice(o.value===n?n:o.value.replace(' గారు',' (respectful)').replace('శ్రీమతి ','Mrs. ').replace('శ్రీ ','Mr. ').replace(' సర్',' Sir').replace(' మేడమ్',' Madam'),o.value) : o),v=>{
      if(v==='custom'){stage='address-input';bubble(text('మీకు నచ్చిన పిలుపు రాయండీ.','Please type your preferred form of address.'));input.focus();}
      else {visitor.address=v==='skip'?visitor.name:v; confirmProfile();}
    });
  }
  function confirmProfile() {
    stage='confirm';
    const g={male:text('పురుషుడు','Male'),female:text('స్త్రీ','Female'),other:text('ఇతరులు','Other'),skip:text('చెప్పలేదు','Not shared')};
    bubble(text('మీ పరిచయం ఇలా ఉందండీ:','Here is your profile:')+'\n'+text('పేరు: ','Name: ')+(visitor.name||'—')+'\n'+text('లింగం: ','Gender: ')+(g[visitor.gender]||'—')+'\n'+text('వయో వర్గం: ','Age group: ')+(visitor.age==='skip'?'—':visitor.age)+'\n'+text('పిలుపు: ','Address: ')+(addressName()||'—'));
    bubble(text('ఇలా ఈ పరికరంలో గుర్తుంచుకోమంటారా?','May I remember this on this device?'));
    replies([choice(text('అవునండీ, నిర్ధారించండి','Confirm'),'yes'),choice(text('మార్చుకోవాలి','Edit'),'edit'),choice(text('సేవ్ చేయకుండా కొనసాగండి','Continue without saving'),'once')],v=>{
      if(v==='edit'){start();return;}
      if(v==='yes'){visitor.confirmed=true;saveProfile();}
      stage='menu'; welcomed=true;
      bubble(greet()+(addressName()?', '+addressName():'')+text('! మన MVS UNIVERSEకి స్వాగతం. చెప్పండీ, మీకు ఏ విషయంలో సహాయం కావాలి?','! Welcome to MVS UNIVERSE. How may I help you today?'));
      menu();
    });
  }
  function start() {
    messages.innerHTML=''; choices.innerHTML=''; input.value=''; lastTopic=null;
    visitor={name:'',address:'',gender:'',age:''}; welcomed=false; stage='intro';
    bubble(text('నమస్కారమండీ! నేను గోదారోడు. మీ వివరాలు చెప్పాలనుకుంటే చెప్పండి. లేదంటే నేరుగా మన మాటలు మొదలుపెడదాం.','Namaskaram! I am Godarodu. You can share a little about yourself, or we can go straight to our conversation.'));
    replies([choice(text('మీ వివరాలు చెప్పండి','Share your details'),'details'),choice(text('స్కిప్','Skip'),'skip')],v=>{
      if(v==='details') ageStep();
      else {stage='menu';welcomed=true;visitor={name:'',address:'',gender:'',age:''};bubble(text('సరే అండీ! మన మాటలు మొదలుపెడదాం. మీకు ఏ Space గురించి తెలుసుకోవాలనుంది?','Of course! Let us begin. Which Space would you like to explore?'));menu();}
    });
  }
  // Local, bilingual knowledge guide. No external AI or personal data transmission.
  const intentWords = [
    ['contact', ['contact','email','reach you','get in touch','సంప్రద','మాట్లాడాలి']],
    ['about', ['mvs universe','mvs univ','about us','about mvs','మా గురించి','విశ్వం అంటే']],
    ['digital', ['website','web site','web design','app development','application','digital','software','వెబ్','వెబ్సైట్','వెబ్‌సైట్','డిజిటల్','యాప్']],
    ['writings', ['writing','poem','poetry','story','stories','కవిత','కథ','రచన','రచనలు']],
    ['devotional', ['devotional','devotion','spiritual','temple','bhakti','భక్తి','ఆధ్యాత్మిక','దేవాలయ','స్తోత్ర']],
    ['education', ['education','learning','school','study','విద్య','చదువు','పాఠం','పాఠశాల']],
    ['creative', ['creative','branding','logo','graphic design','poster','సృజన','డిజైన్','లోగో','బ్రాండింగ్','పోస్టర్']]
  ];
  function guide(value) {
    const lower=value.toLowerCase().trim();
    if (/not interested|no thanks|stop|ఆసక్తి లేదు|వద్దు|ఇష్టం లేదు/.test(lower)) {
      choices.innerHTML='';
      bubble(text('సరేనండీ. మీకు అవసరమైనప్పుడు అడగండి.','Of course. Ask whenever you need anything.'));
      return;
    }
    if (/^(hi|hello|hey|నమస్కారం|నమస్తే)[! .]*$/.test(lower)) {
      bubble(greet() + text('! చెప్పండీ, ఏ విషయం గురించి తెలుసుకోవాలనుంది?','! What would you like to explore?')); return;
    }
    if (/^(thanks|thank you|ధన్యవాదాలు|థాంక్యూ)[! .]*$/.test(lower)) {
      bubble(text('మీకు ఉపయోగపడినందుకు సంతోషమండీ.','You are welcome!')); return;
    }
    if (/^(menu|spaces|మెనూ|స్పేస్‌లు)$/.test(lower)) {menu();return;}
    if (lastTopic && /^(open|open page|open this|పేజీ తెరవండి|తెరవండి)[! .]*$/.test(lower)) {
      location.href=url(data[lastTopic].href); return;
    }
    const match=intentWords.find(([id,words])=>words.some(w=>lower.includes(w)));
    if(match){answer(match[0]);return;}
    if(lastTopic && /^(more|tell me more|ఇంకా|ఇంకా చెప్పండి)[! .]*$/.test(lower)){
      answer(lastTopic);return;
    }
    bubble(text('ఈ విషయం గురించి నా దగ్గర నిర్ధారించిన సమాచారం లేదండీ. మన ఐదు Spaces లేదా Contact పేజీ ద్వారా తెలుసుకోవచ్చు.','I do not have confirmed information on that yet. You can explore our five Spaces or the Contact page.'));
    menu();
  }
  function handle(value) {
    value=value.trim().slice(0,500); if(!value)return;
    input.value=''; bubble(value,'user'); choices.innerHTML='';
    if(stage==='name-input'){visitor.name=value.slice(0,60);salutation();return;}
    if(stage==='address-input'){visitor.address=value.slice(0,60);confirmProfile();return;}
    if(stage==='menu'){guide(value);return;}
    bubble(text('ముందుగా పైన ఉన్న ఎంపికల్లో ఒకటి ఎంచుకోండి.','Please select one of the options above.'));
  }
  function open() {
    overlay.hidden = false;
    showConversation();
    window.dispatchEvent(new Event('mvs-godarodu-open'));
    if (stage === 'closed') {
      if (visitor.confirmed) {
        stage='menu'; welcomed=true;
        bubble(greet()+(addressName()?', '+addressName():'')+text('! మళ్లీ స్వాగతమండీ. చెప్పండి, మీకు ఎలా సహాయపడగలను?','! Welcome back. How may I help?')); menu();
      } else start();
    }
    input.focus();
  }
  function close() { overlay.hidden = true; }
  // Move the launcher and the open panel independently, keeping both on screen.
  const panel=overlay.querySelector('.mvs-chat-window');
  const head=overlay.querySelector('.mvs-chat-head');
  function draggable(handle, target, key, isLauncher) {
    let drag=null, moved=false;
    const place=(x,y)=>{
      const rect=target.getBoundingClientRect();
      x=Math.max(0,Math.min(x,window.innerWidth-rect.width));
      y=Math.max(0,Math.min(y,window.innerHeight-rect.height));
      target.style.position='fixed'; target.style.left=x+'px'; target.style.top=y+'px'; target.style.right='auto'; target.style.bottom='auto';
      return {x,y};
    };
    const restore=()=>{try {const pos=JSON.parse(localStorage.getItem(key)||'null'); if(pos)place(pos.x,pos.y);}catch(_){}};
    if(isLauncher) restore();
    else window.addEventListener('mvs-godarodu-open',restore);
    handle.addEventListener('pointerdown',e=>{
      if(e.button!==0 || (!isLauncher && e.target.closest('button')))return;
      const r=target.getBoundingClientRect(); drag={id:e.pointerId,x:e.clientX,y:e.clientY,left:r.left,top:r.top}; moved=false; handle.setPointerCapture(e.pointerId);
    });
    handle.addEventListener('pointermove',e=>{
      if(!drag||drag.id!==e.pointerId)return;
      const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
      if(Math.hypot(dx,dy)>5)moved=true;
      if(moved)place(drag.left+dx,drag.top+dy);
    });
    const finish=e=>{if(!drag||drag.id!==e.pointerId)return; if(moved){const r=target.getBoundingClientRect();try{localStorage.setItem(key,JSON.stringify({x:r.left,y:r.top}));}catch(_){}} drag=null;};
    handle.addEventListener('pointerup',finish);handle.addEventListener('pointercancel',finish);
    if(isLauncher)handle.addEventListener('click',e=>{if(moved){e.stopImmediatePropagation();moved=false;}},true);
    window.addEventListener('resize',()=>{if(target.getClientRects().length && target.style.left){const r=target.getBoundingClientRect();place(r.left,r.top);}});
  }
  draggable(launcher,launcher,'mvs-godarodu-launch-position',true);
  draggable(head,panel,'mvs-godarodu-panel-position',false);
  launcher.addEventListener('click', open);
  overlay.querySelector('[data-chat-close]').addEventListener('click', close);
  overlay.querySelector('[data-chat-minimize]').addEventListener('click', close);
  overlay.querySelector('[data-chat-restart]').addEventListener('click', () => { showConversation(); if (visitor.confirmed) { messages.innerHTML=''; stage='menu'; welcomed=false; menu(); } else start(); });
  overlay.addEventListener('click', event => { if (event.target === overlay) close(); });
  overlay.querySelector('#mvs-chat-form').addEventListener('submit', event => { event.preventDefault(); handle(input.value); });
  document.addEventListener('keydown', event => { if (event.key === 'Escape' && !overlay.hidden) close(); });

  function applyLanguage() {
    document.documentElement.lang = lang;
    const languageButton = document.getElementById('mvs-language');
    languageButton.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/></svg>';
    languageButton.setAttribute('aria-label', lang === 'te' ? 'Switch to English' : 'తెలుగులోకి మార్చండి');
    languageButton.title = lang === 'te' ? 'Switch to English' : 'తెలుగులోకి మార్చండి';
    document.getElementById('mvs-menu').setAttribute('aria-label', text('నావిగేషన్ తెరవండి','Open navigation'));
    header.querySelector('[data-mvs="universe"]').textContent = text('విశ్వం','Universe');
    header.querySelector('[data-mvs="words"]').textContent = text('మీతో మా మాట','A Word with You');
    header.querySelector('[data-mvs="about"]').textContent = text('మా గురించి','About Us');
    header.querySelector('[data-mvs="contact"]').textContent = text('సంప్రదించండి','Contact');
    header.querySelector('.mvs-dropdown>button').textContent = text('మా ప్రపంచాలు','Our Spaces') + ' ▾';
    header.querySelectorAll('.mvs-space-menu-card').forEach((a,i) => {
      const s = spaces[i];
      a.querySelector('strong').textContent = s.te;
      a.querySelector('small').textContent = (lang === 'te' ? s.elementTe : s.elementEn) + ' · ' + (lang === 'te' ? s.descTe : s.descEn);
    });
    footer.querySelector('.mvs-footer-tagline').textContent = text('మనం · విశ్వం · సూక్ష్మం','Manam · Vishwam · Sookshmam');
    footer.querySelector('.mvs-footer-description').textContent = text('ప్రతి ఆలోచన ఒక ఆరంభం. ప్రతి అన్వేషణ ఒక కొత్త ప్రయాణం.','Every idea is a beginning. Every exploration is a new journey.');
    footer.querySelector('.mvs-footer-spaces-title').textContent = text('మా ఐదు స్పేస్‌లు','Our Five Spaces');
    footer.querySelector('.mvs-footer-quick-title').textContent = text('త్వరిత లింకులు','Quick Links');
    footer.querySelectorAll('.mvs-footer-spaces a').forEach((a,i) => a.textContent = spaces[i].te);
    footer.querySelector('[data-footer="universe"]').textContent = text('విశ్వం','Universe');
    footer.querySelector('[data-footer="about"]').textContent = text('మా గురించి','About Us');
    footer.querySelector('[data-footer="contact"]').textContent = text('సంప్రదించండి','Contact');
    footer.querySelector('[data-footer="words"]').textContent = text('మీతో మా మాట','A Word with You');
    launcher.querySelector('.mvs-launch-label').textContent = text('గోదారోడు','Godarodu');
    launcher.setAttribute('aria-label', text('గోదారోడు సంభాషణ తెరవండి','Open Godarodu chat'));
    overlay.querySelector('.mvs-chat-head-copy strong').textContent = text('గోదారోడు','Godarodu');
    overlay.querySelector('.mvs-chat-head-copy small').textContent = text('గోదావరి ఒడ్డు నుంచి మీకు స్వాగతం','Greetings from the banks of the Godavari');
    input.placeholder = text('మీ సందేశం...','Type your message...');
    input.setAttribute('aria-label', text('మీ సందేశం','Your message'));
    document.querySelectorAll('[data-te][data-en]').forEach(el => {
      const value = el.getAttribute('data-' + lang);
      if (value !== null) el.innerHTML = value;
    });
    if (currentSpace) {
      const note = document.querySelector('.mvs-element-note');
      if (note) note.innerHTML = '<span aria-hidden="true">' + currentSpace.symbol + '</span> ' + text('పంచభూతం · ','Panchabhuta · ') + (lang === 'te' ? currentSpace.elementTe : currentSpace.elementEn);
    }
    const searchBox = document.getElementById('search');
    if (searchBox) {
      searchBox.placeholder = text('క్లయింట్లు, ప్రత్యేకతలు లేదా సేవలను వెతకండి…','Search clients, specialties or services…');
      searchBox.setAttribute('aria-label', text('పోర్ట్‌ఫోలియోలో వెతకండి','Search portfolio'));
    }
    tabLabels();
    if (profileMode) showProfile();
    if (!overlay.hidden && !profileMode && stage === 'menu') menu();
    window.dispatchEvent(new CustomEvent('mvs-language-change', {detail:{language:lang}}));
  }
  const installButton = header.querySelector('#mvs-install');
  const appleMobile = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if (installButton) {
    installButton.setAttribute('aria-label','Install MVS Universe');
    installButton.hidden = installed();
    installButton.addEventListener('click', async () => {
      if (installPrompt) {
        const prompt = installPrompt;
        installPrompt = null;
        try { await prompt.prompt(); await prompt.userChoice; } catch (_) {}
        installButton.hidden = true;
      } else if (!installed()) {
        const dialog = document.createElement('dialog');
        dialog.className = 'mvs-install-help';
        dialog.innerHTML = '<h2>Install MVS UNIVERSE</h2><p></p><button type="button">OK</button>';
        dialog.querySelector('p').textContent = lang === 'te' ? 'బ్రౌజర్ మెనూలో Install app లేదా Add to Home screen ఎంచుకోండి (అందుబాటులో ఉంటే).' : 'Open your browser menu and choose Install app or Add to Home screen, if available.';
        dialog.querySelector('button').addEventListener('click', () => dialog.close());
        dialog.addEventListener('close', () => dialog.remove(), {once:true});
        document.body.appendChild(dialog);
        dialog.showModal();
      }
    });
  }
  header.querySelector('[data-theme-toggle]').addEventListener('click', () => setTheme(theme === 'dark' ? 'light' : 'dark', true));
  const welcomeThemeButton = document.querySelector('#mvs-welcome-screen [data-theme-toggle]');
  if (welcomeThemeButton) welcomeThemeButton.addEventListener('click', () => setTheme(theme === 'dark' ? 'light' : 'dark', true));
  refreshThemeButtons();
  document.getElementById('mvs-language').addEventListener('click', () => {
    lang = lang === 'te' ? 'en' : 'te';
    try { localStorage.setItem(langKey, lang); } catch (_) {}
    applyLanguage();
  });
  document.getElementById('mvs-menu').addEventListener('click', () => {
    const nav = document.getElementById('mvs-nav');
    const isOpen = nav.classList.toggle('open');
    document.getElementById('mvs-menu').setAttribute('aria-expanded', String(isOpen));
    document.getElementById('mvs-menu').innerHTML = isOpen ? '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg>' : '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>';
  });
  const dropdown = document.getElementById('mvs-dropdown');
  dropdown.querySelector('button').addEventListener('click', () => {
    const isOpen = dropdown.classList.toggle('open');
    dropdown.querySelector('button').setAttribute('aria-expanded', String(isOpen));
  });
  document.addEventListener('click', event => {
    if (!dropdown.contains(event.target)) {
      dropdown.classList.remove('open');
      dropdown.querySelector('button').setAttribute('aria-expanded','false');
    }
  });
  document.querySelectorAll('.mvs-nav a').forEach(a => a.addEventListener('click', () => document.getElementById('mvs-nav').classList.remove('open')));
  if (currentSpace) {
    const hero = document.querySelector('.hero');
    if (hero) {
      const note = document.createElement('div');
      note.className = 'mvs-element-note mvs-element-' + currentSpace.id;
      note.innerHTML = '<span aria-hidden="true">' + currentSpace.symbol + '</span> ' + text('పంచభూతం · ','Panchabhuta · ') + currentSpace.elementTe;
      const label = hero.querySelector('.kicker,.eyebrow');
      if (label) {
        label.textContent = currentSpace.te.toUpperCase() + ' • ' + currentSpace.elementEn.toUpperCase();
        label.insertAdjacentElement('afterend', note);
      } else hero.insertBefore(note, hero.firstChild);
    }
  }
  const intro = document.getElementById('meetho-maa-maata');
  if (intro) {
    const button = intro.querySelector('[data-open-godarodu]');
    if (button) button.addEventListener('click', open);
  }
  if (location.hash === '#meetho-maa-maata') {
    setTimeout(() => document.getElementById('meetho-maa-maata')?.scrollIntoView(), 250);
  }
  applyLanguage();

  // First-visit welcome: optional name, a full-screen wish, then automatic cosmic-orbit entry.
  const welcome = document.getElementById('mvs-welcome-screen');
  const orbitCore = welcome && welcome.querySelector('.mvs-orbit-core');
  if (orbitCore) {
    orbitCore.innerHTML = cosmicLogo('orbit-entry');
    const entryTag = orbitCore.querySelector('.mvs-cosmic-tag');
    const updateEntryTag = () => {
      if (entryTag) entryTag.textContent = text('మనం · విశ్వం · సూక్ష్మం', 'Manam · Vishwam · Sookshmam');
    };
    updateEntryTag();
    window.addEventListener('mvs-language-change', updateEntryTag);
  }
  const welcomeBrand = welcome && welcome.querySelector('.mvs-welcome-brand h1');
  if (welcomeBrand) {
    welcomeBrand.innerHTML = cosmicLogo('welcome');
    welcomeBrand.setAttribute('aria-label','MVS Universe');
  }
  if (welcome) {
    const seenKey = 'mvs-universe-welcome-completed';
    let seen = false;
    try { seen = localStorage.getItem(seenKey) === '1'; }
    catch (_) { try { seen = sessionStorage.getItem(seenKey) === '1'; } catch (_) {} }
    if (!seen) {
      welcome.hidden = false;
      document.body.classList.add('mvs-welcome-open');
      const form = welcome.querySelector('[data-welcome-form]');
      const nameInput = welcome.querySelector('#mvs-welcome-name');
      const wishSection = welcome.querySelector('[data-welcome-wish]');
      const wishGreeting = welcome.querySelector('[data-wish-greeting]');
      const wishTitle = welcome.querySelector('[data-wish-title]');
      const wishLines = [1,2,3].map(number => welcome.querySelector('[data-wish-line="' + number + '"]'));
      let visitorName = '';
      let entryStarted = false;
      const renderWish = () => {
        const isTelugu = lang === 'te';
        wishGreeting.textContent = visitorName
          ? (isTelugu ? 'నమస్కారం, ' + visitorName + ' గారు!' : 'Namaskaram, ' + visitorName + '!')
          : (isTelugu ? 'నమస్కారం!' : 'Namaskaram!');
        wishTitle.textContent = isTelugu
          ? 'మన విశ్వంలోకి మీకు హృదయపూర్వక స్వాగతం!'
          : 'A heartfelt welcome to our Universe!';
        const lines = isTelugu
          ? ['మీ ఆలోచనలకు కొత్త దారులు…','మీ అన్వేషణకు కొత్త ప్రపంచాలు…','మీ ప్రయాణానికి మా శుభాకాంక్షలు!']
          : ['New paths for your ideas…','New worlds for your explorations…','Our best wishes for your journey!'];
        wishLines.forEach((line,index) => { if (line) line.textContent = lines[index]; });
      };
      const finishEntry = () => {
        welcome.hidden = true;
        document.body.classList.remove('mvs-welcome-open', 'mvs-home-revealing');
        try { localStorage.setItem(seenKey, '1'); }
        catch (_) { try { sessionStorage.setItem(seenKey, '1'); } catch (_) {} }
        welcome.classList.remove('is-wishing', 'is-message-fading', 'is-orbiting', 'is-home-revealing');
      };
      const beginEntry = () => {
        if (entryStarted) return;
        entryStarted = true;
        const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (reducedMotion) {
          finishEntry();
          return;
        }
        // Sequential journey: wish -> fade -> orbit -> reveal home. No effects overlap.
        welcome.classList.add('is-message-fading');
        window.setTimeout(() => {
          // Permanently hide the completed wish before Orbit starts; prevents it reappearing on Home Reveal.
          if (wishSection) wishSection.hidden = true;
          welcome.classList.remove('is-wishing', 'is-message-fading');
          welcome.classList.add('is-orbiting');
          window.setTimeout(() => {
            welcome.classList.remove('is-orbiting');
            welcome.classList.add('is-home-revealing');
            document.body.classList.add('mvs-home-revealing');
            window.setTimeout(finishEntry, 500);
          }, 2400);
        }, 500);
      };
      form?.addEventListener('submit', event => {
        event.preventDefault();
        if (entryStarted || welcome.classList.contains('is-wishing')) return;
        visitorName = (nameInput?.value || '').trim().slice(0, 60);
        renderWish();
        if (wishSection) wishSection.hidden = false;
        welcome.classList.add('is-wishing');
        // Keep the welcome message alone on screen before its fade-out begins.
        window.setTimeout(beginEntry, 1500);
      });
      window.addEventListener('mvs-language-change', renderWish);
      const placeholder = () => {
        if (!nameInput) return;
        nameInput.placeholder = lang === 'te' ? nameInput.dataset.placeholderTe : nameInput.dataset.placeholderEn;
      };
      placeholder();
      window.addEventListener('mvs-language-change', placeholder);
    } else if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      // Returning visitors see the cosmic brand opening, without repeating the name form.
      welcome.hidden = false;
      document.body.classList.add('mvs-welcome-open');
      welcome.classList.add('is-orbiting');
      window.setTimeout(() => {
        welcome.classList.remove('is-orbiting');
        welcome.classList.add('is-home-revealing');
        document.body.classList.add('mvs-home-revealing');
        window.setTimeout(() => {
          welcome.hidden = true;
          welcome.classList.remove('is-home-revealing');
          document.body.classList.remove('mvs-welcome-open', 'mvs-home-revealing');
        }, 500);
      }, 2400);
    }
  }
})();