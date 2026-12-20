(() => {
  'use strict';
  const study = document.getElementById('diagnosis');
  if (!study) return;
  const playerLabels = Array.from(document.querySelectorAll('audio[data-aria-zh]'),
    player => ({player, english: player.getAttribute('aria-label')}));
  function updateLanguage() {
    const chinese = document.documentElement.lang === 'zh-CN';
    playerLabels.forEach(({player, english}) => {
      player.setAttribute('aria-label', chinese ? player.dataset.ariaZh : english);
    });
    document.querySelector('.r1-model-picker').setAttribute('aria-label', chinese ? '选择模型' : 'Choose a model');
    document.querySelector('.site-header nav').setAttribute('aria-label', chinese ? '主导航' : 'Main navigation');
  }
  function updateProbeLabel(){
    if (document.documentElement.lang !== 'zh-CN') return;
    const key = document.querySelector('input[name=r1-metric]:checked')?.value;
    const name = document.getElementById('r1-model-name').textContent;
    document.getElementById('r1-chart-image').alt = name + ' · ' +
      (key === 'D' ? '声纹移动量 D' : '目标相似度降幅 A') + '，ECAPA 与 Resemblyzer 的合格均值、执行点与范围';
  }
  updateProbeLabel();
  document.addEventListener('cloneblock:modelchange', updateProbeLabel);
  updateLanguage();
  document.addEventListener('cloneblock:languagechange', updateLanguage);
})();
