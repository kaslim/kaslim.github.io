(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const all = selector => Array.from(document.querySelectorAll(selector));
  const language = $('language-toggle');
  const translations = all('[data-zh], [data-zh-html], [data-zh-aria]').map(el => {
    const attr = el.hasAttribute('data-zh-aria');
    const html = el.hasAttribute('data-zh-html');
    const en = attr ? el.getAttribute('aria-label') : html ? el.innerHTML : el.textContent;
    return cn => {
      if (attr) el.setAttribute('aria-label', cn ? el.dataset.zhAria : en);
      else if (html) el.innerHTML = cn ? el.dataset.zhHtml : en;
      else el.textContent = cn ? el.dataset.zh : en;
    };
  });
  const localLinks = all('a[href]').filter(a => /^(maia|ts-ramia|lsa-probe|cloneblock-rt)\//.test(a.getAttribute('href')))
    .map(a => [a, a.getAttribute('href')]);
  const projects = all('.project');
  const filters = all('[data-filter]');
  const projectToggle = $('project-toggle');
  const publicationToggle = $('publication-toggle');
  const menuToggle = $('menu-toggle');
  let cn = false;
  let category = 'all';

  function renderLists() {
    const expanded = projectToggle.getAttribute('aria-expanded') === 'true';
    const showAllPapers = publicationToggle.getAttribute('aria-expanded') === 'true';
    for (const filter of filters) filter.setAttribute('aria-pressed', String(filter.dataset.filter === category));
    projects.forEach((project, i) => {
      project.hidden = category === 'all' ? !expanded && i >= 6 : !project.dataset.categories.split(' ').includes(category);
    });
    projectToggle.parentElement.hidden = category !== 'all';
    projectToggle.textContent = expanded ? (cn ? '收起项目' : 'Show fewer projects') : (cn ? '查看全部 10 个项目' : 'View all 10 projects');
    all('.publication-extra').forEach(row => { row.hidden = !showAllPapers; });
    publicationToggle.textContent = showAllPapers ? (cn ? '收起论文' : 'Show fewer publications') : (cn ? '查看全部 11 篇论文' : 'View all 11 publications');
  }
  for (const button of [projectToggle, publicationToggle]) {
    button.addEventListener('click', () => {
      const collapse = button.getAttribute('aria-expanded') === 'true';
      button.setAttribute('aria-expanded', String(!collapse));
      renderLists();
      if (collapse) button.scrollIntoView({block:'nearest',behavior:'instant'});
    });
  }
  filters.forEach(btn => btn.addEventListener('click', () => {
    category = btn.dataset.filter;
    renderLists();
  }));

  function setLanguage(value, write = false) {
    cn = value === 'zh-CN' || value === 'zh';
    document.documentElement.lang = cn ? 'zh-CN' : 'en';
    document.title = cn ? '刘宇轩 · 可信语音与音乐人工智能' : 'Yuxuan Liu · Trustworthy Speech & Music AI';
    translations.forEach(render => render(cn));
    localLinks.forEach(([el, path]) => {
      const code = path.startsWith('ts-ramia/') ? 'zh' : 'zh-CN';
      el.setAttribute('href', cn ? path + '?lang=' + code : path);
    });
    language.querySelector('span').textContent = cn ? 'EN' : '中文';
    language.setAttribute('aria-label', cn ? 'Switch to English' : '切换到中文');
    renderLists();
    if (write) {
      const url = new URL(location.href);
      url.searchParams.set('lang',document.documentElement.lang);
      history.replaceState(history.state,'',url);
    }
    document.dispatchEvent(new CustomEvent('home:languagechange',{detail:{language:document.documentElement.lang}}));
  }
  language.addEventListener('click',()=>setLanguage(cn ? 'en' : 'zh-CN',true));
  setLanguage(new URL(location.href).searchParams.get('lang'));
  window.__homeI18n = {setLanguage, getLanguage: () => document.documentElement.lang};

  function menu(open) {
    menuToggle.setAttribute('aria-expanded',String(open));
    $('site-links').classList.toggle('open', open);
  }
  menuToggle.addEventListener('click',()=>menu(menuToggle.getAttribute('aria-expanded') !== 'true'));
  document.addEventListener('click',event=>{
    if (!menuToggle.contains(event.target)) menu(false);
  });
  document.addEventListener('keydown',event=>{
    if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
      menu(false);menuToggle.focus();
    }
  });
  document.addEventListener('focusin',event=>{if(!event.target.closest('.navigation'))menu(false)});
  const navLinks = all('#site-links a');
  const track = () => {
    let active = '';
    for (const item of navLinks) {
      if ($(item.hash.slice(1)).getBoundingClientRect().top <= 140) active = item.hash;
    }
    if (innerHeight+scrollY >= document.documentElement.scrollHeight - 5) active = '#contact';
    for(const item of navLinks) {
      if (item.hash === active) item.setAttribute('aria-current','location');
      else item.removeAttribute('aria-current');
    }
  };
  addEventListener('scroll',track,{passive:true});
  function showAnchor() {
    const anchor = $(location.hash.slice(1));
    if (anchor?.matches('details')) anchor.open = true;
    if (anchor?.id === 'demos') {
      category = 'all';
      projectToggle.setAttribute('aria-expanded','true');
      renderLists();
    }
    track();
  }
  showAnchor();
  addEventListener('hashchange',showAnchor);
})();
