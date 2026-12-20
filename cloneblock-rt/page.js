(() => {
  'use strict';
  const bilingual = [...document.querySelectorAll('[data-zh]')].map(node => ({node,en:node.innerHTML,zh:node.dataset.zh}));
  let language = new URLSearchParams(location.search).get('lang') === 'zh-CN' ? 'zh-CN' : 'en';
  const languageButton = document.getElementById('language');
  function applyLanguage() {
    const isZh = language === 'zh-CN';
    for (const {node,en,zh} of bilingual) node.innerHTML = isZh ? zh : en;
    document.documentElement.lang = language;
    document.title = isZh ? '从人耳感知重新思考声音克隆保护 · 刘宇轩' : 'Voice Cloning Protection Through Human Perception · Yuxuan Liu';
    languageButton.textContent = isZh ? 'EN' : '中文';
    languageButton.setAttribute('aria-label',isZh ? 'Switch to English' : '切换到中文');
    const url = new URL(location.href);
    if(isZh) url.searchParams.set('lang','zh-CN'); else url.searchParams.delete('lang');
    history.replaceState(null,'',url);
    document.querySelectorAll('[data-home],[data-home-projects]').forEach(a => {
      const target = new URL(a.hasAttribute('data-home-projects') ? '../#demos' : '../',location.href);
      if(isZh) target.searchParams.set('lang','zh-CN');
      a.href = target.href;
    });

    document.dispatchEvent(new CustomEvent('cloneblock:languagechange',{detail:{language}}));
  }
  languageButton.addEventListener('click',()=>{language=language==='en'?'zh-CN':'en';applyLanguage();});
  document.querySelectorAll('audio,video').forEach(media => {
    media.addEventListener('play',()=>document.querySelectorAll('audio,video').forEach(other=>{if(other!==media) other.pause();}));
    media.addEventListener('error',()=>{
      if(media.parentNode.querySelector('.media-error')) return;
      const p=document.createElement('p');p.className='media-error';
      const a=document.createElement('a');a.href=media.querySelector('source')?.src||media.src;
      a.textContent=language==='zh-CN'?'打开原始媒体文件':'Open the media file';p.append(a);media.after(p);
    });
  });

  applyLanguage();
})();
