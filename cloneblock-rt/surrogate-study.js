(() => {
  'use strict';
  const study = document.getElementById('surrogate-study');
  if (!study) return;
  const tabs = study.querySelector('.study-tabs');
  const steps = Array.from(tabs.querySelectorAll('button'), button => ({
    button, panel: document.getElementById(button.getAttribute('aria-controls'))
  }));
  const figures = Array.from(study.querySelectorAll('[data-alt-zh]'), img => ({
    img, en: img.alt, zh: img.dataset.altZh
  }));

  function select(index, moveFocus = false) {
    steps.forEach(({ button, panel }, i) => {
      const current = index === i;
      button.setAttribute('aria-selected', String(current));
      button.tabIndex = current ? 0 : -1;
      panel.hidden = !current;
    });
    if (moveFocus) steps[index].button.focus();
  }

  tabs.setAttribute('role', 'tablist');
  steps.forEach(({ button, panel }, i) => {
    button.setAttribute('role', 'tab');
    panel.setAttribute('role', 'tabpanel');
    panel.tabIndex = 0;
    button.addEventListener('click', () => select(i));
    button.addEventListener('keydown', event => {
      const count = steps.length;
      const move = {
        ArrowLeft: (i + count - 1) % count,
        ArrowRight: (i + 1) % count,
        Home: 0, End: count - 1
      }[event.key];
      if (move === undefined) return;
      event.preventDefault();
      select(move, true);
    });
  });

  function updateLanguage() {
    const chinese = document.documentElement.lang === 'zh-CN';
    figures.forEach(({ img, en, zh }) => { img.alt = chinese ? zh : en; });
    document.querySelector('.site-header nav').setAttribute('aria-label', chinese ? '主导航' : 'Main navigation');
  }
  select(0);
  updateLanguage();
  document.addEventListener('cloneblock:languagechange', updateLanguage);
})();
