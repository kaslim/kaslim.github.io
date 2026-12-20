(() => {
  'use strict';
  const root=document.getElementById('module-attribution');
  if(!root) return;
  // Strict paired condition swaps. Each value is [shifts, eligible directions].
  const cases = {
    seedvc: {
      name: "Seed-VC v2",
      paths: ["The style vector and reference Mel are extracted separately. The Mel length sets the time grid for the content codes.","风格向量和参考 Mel 分别提取，Mel 的长度决定内容码要对齐到多少帧。"],
      parts: [{"indices": [0],"value": [0,4]},{"indices": [1],"value": [4,4]},{"indices": [2],"value": [0,4]},{"indices": [0,1],"value": [4,4]},{"indices": [0,2],"value": [0,4]},{"indices": [1,2],"value": [4,4]},{"indices": [0,1,2],"value": [4,4]}],
      labels: [["Style vector","Reference Mel","Content + timing"],["风格向量","参考 Mel","内容码与网格"]],
      description: ["Swapping the reference Mel alone shifted the scores toward the donor in every eligible direction. Swapping style alone never did.","只换参考 Mel，每个可判方向都转向了换入者。只换风格向量，一次也没有。"]
    },
    qwen3: {
      name: "Qwen3-TTS",
      paths: ["Two paths read the recording. One extracts a speaker vector, the other speech codes. The acoustic codes depend on earlier quantization stages.","录音分两路提取说话人向量和语音码。声学码内部，前一级量化决定后一级要编码的残差。"],
      parts: [{"indices": [0],"value": [2,4]},{"indices": [1],"value": [2,4]},{"indices": [2],"value": [0,4]},{"indices": [0,1],"value": [4,4]},{"indices": [0,2],"value": [2,4]},{"indices": [1,2],"value": [2,4]},{"indices": [0,1,2],"value": [4,4]}],
      labels: [["Speaker vector","Codes 1–15","Code 0 + timing"],["说话人向量","第 1–15 列码","第 0 列码与网格"]],
      description: ["The vector alone and codes 1–15 alone each shifted the voice in two of four directions. Together they did so in all four.","单换说话人向量，或只换第 1–15 列语音码，四次中各有两次更像换入者。两者一起换，四次都更像换入者。"]
    },
    f5: {
      name: "F5-TTS",
      paths: ["F5 reads the reference Mel spectrogram as context and keeps it as a fixed prefix. There is no separate speaker vector.","F5 把参考 Mel 频谱作为生成上下文，同时固定这段前缀。它没有独立的说话人向量。"],
      parts: [{"indices": [0],"value": [0,6]},{"indices": [1],"value": [1,6]},{"indices": [2],"value": [0,6]},{"indices": [0,1],"value": [5,6]},{"indices": [0,2],"value": [0,6]},{"indices": [1,2],"value": [5,6]},{"indices": [0,1,2],"value": [6,6]}],
      labels: [["Time mean","Low-order dynamics","Fine detail, length + level"],["长期均值","低阶动态","细谱、长度与响度"]],
      description: ["Swapping low-order dynamics alone worked once. Adding the time mean raised the count to five out of six.","单换低阶动态，六次中只有一次转向。把长期均值一起换入，就有五次转向。"]
    },
    openvoice: {
      name: "OpenVoice V2",
      paths: ["The recording becomes one target vector. The reverse flow uses it to change the source voice.","参考录音被压缩成一个目标向量，逆向流据此改变源语音的音色。"],
      parts: [{"indices": [0],"value": [4,4]}],
      labels: [["Target vector"],["目标向量"]],
      description: ["The target vector enters the reverse flow. In this configuration the decoder’s direct speaker input is zero.","目标向量通过逆向流影响输出。在这个配置中，解码器直接读取的说话人条件为零。"]
    },
    cosy3: {
      name: "CosyVoice 3",
      paths: ["The language model and the flow model read the same speech codes. The flow model also reads a speaker vector and reference Mel.","语言模型与流模型共用同一串提示码，流模型还读取说话人向量与参考 Mel。"],
      parts: [{"indices": [0],"value": [5,6]},{"indices": [1],"value": [0,6]},{"indices": [2],"value": [0,6]},{"indices": [0,1],"value": [5,6]},{"indices": [0,2],"value": [6,6]},{"indices": [1,2],"value": [0,6]},{"indices": [0,1,2],"value": [6,6]}],
      labels: [["Speaker vector","LM codes","Flow codes + Mel"],["说话人向量","语言模型提示码","流模型提示码与 Mel"]],
      description: ["The speaker vector alone shifted five of six directions. With the Flow prompt, it shifted all six. The native system feeds the same speech codes to both branches.","单换向量，六次中五次转向。加上流模型提示包后，六次都转向。在真实入口，两条分支必须使用同一串语音码。"]
    },
    chatterbox: {
      name: "Chatterbox Turbo",
      paths: ["T3 builds a prefix from the reference. S3Gen reads speaker features and acoustic prompts from the same recording.","T3 用参考录音构建前缀，S3Gen 从同一份录音读取说话人特征和声学提示。"],
      parts: [{"indices": [0],"value": [0,4]},{"indices": [1],"value": [0,4]},{"indices": [2],"value": [0,4]},{"indices": [0,1],"value": [0,4]},{"indices": [0,2],"value": [4,4]},{"indices": [1,2],"value": [4,4]},{"indices": [0,1,2],"value": [4,4]}],
      labels: [["Speaker vectors","T3 prompt","S3Gen prompt"],["说话人向量组","T3 提示码","S3Gen 提示包"]],
      description: ["No group worked on its own. Pairing the S3Gen prompt with either of the other groups changed the preferred speaker in every eligible direction.","单换任何一组都没有转向。把 S3Gen 提示包和另外任一组一起换，每个可判方向都发生了转向。"]
    },
    voxcpm2: {
      name: "VoxCPM2",
      paths: ["One VAE encodes the recording twice with different padding. The two sequences have the same number of blocks.","同一个 VAE 用两种填充方式处理同一段录音，两段参考序列的块数必须相等。"],
      parts: [{"indices": [0],"value": [0,4]},{"indices": [1],"value": [0,4]},{"indices": [2],"value": [3,4]},{"indices": [0,1],"value": [1,4]},{"indices": [0,2],"value": [4,4]},{"indices": [1,2],"value": [4,4]},{"indices": [0,1,2],"value": [4,4]}],
      labels: [["Prefix","Final 6 blocks","Earlier blocks + timing"],["独立参考前缀","续写末 6 块","续写前段与网格"]],
      description: ["The earlier continuation blocks and their timing accounted for three shifts in four directions. The swap also changed position and length.","连同时间网格一起换入续写前段，四次中有三次转向。这里同时改变了位置和长度。"]
    },
    fish_s2: {
      name: "Fish S2 Pro",
      paths: ["The codec reconstructs the first code and subtracts it. The next stage quantizes what remains.","编解码器先用第 0 行码重建信号，扣掉重建部分，再让后续各级量化剩余信息。"],
      parts: [{"indices": [0],"value": [0,6]},{"indices": [1],"value": [0,6]},{"indices": [2],"value": [1,6]},{"indices": [0,1],"value": [2,6]},{"indices": [0,2],"value": [6,6]},{"indices": [1,2],"value": [3,6]},{"indices": [0,1,2],"value": [6,6]}],
      labels: [["Residuals 1–3","Residuals 4–9","Code 0 + timing"],["残差码第 1–3 行","残差码第 4–9 行","第 0 行码与网格"]],
      description: ["Residual rows 1–3 alone produced no shifts. Pairing them with row 0 and its timing produced six out of six.","只换第 1–3 行残差码，没有一次转向。同时换入第 0 行和网格后，六次都转向。"]
    },
    freevc: {
      name: "FreeVC",
      paths: ["One speaker vector feeds both the reverse flow and the decoder. Changing that vector affects both routes.","同一个说话人向量送入逆向流和解码器，改变它会同时影响两条路径。"],
      parts: [{"indices": [0],"value": [6,6]}],
      labels: [["Shared target vector"],["共享目标向量"]],
      description: ["The flow and decoder read the same target vector. Swapping it shifted both verifiers toward the other speaker in every eligible direction.","逆向流和解码器读取同一个目标向量。换掉这个向量后，两个评分器在每个可判方向上都更偏向换入者。"]
    }
  };
  const base='assets/module-attribution-r1/';
  let dataset,selected='seedvc',metric='A';
  const validIds=[...root.querySelectorAll('[data-r1-model]')].map(b=>b.dataset.r1Model);
  const requested=new URLSearchParams(location.search).get('model');
  if(validIds.includes(requested)) selected=requested;
  const el=id=>document.getElementById(id);
  const isZh=()=>document.documentElement.lang==='zh-CN';
  const unknown=()=>isZh()?'未知':'Unknown';
  const range=(v)=>!v||v[0]===null?unknown():(v[0]===v[1]?String(v[0]):v[0]+'–'+v[1]);
  const cautionsZh={
    f5:'DiT 联合输入和主干输出均注入 32 次；不与单次参考条件或 Vocos 作贡献排名。40 格中 16 格的 A 方向在两编码器间相反。',
    qwen3:'Talker 实际注入 36–53 次，Subtalker 为 540–690 次。相同逐次强度不等于相同累计剂量；解码首层还包含参考前缀。',
    openvoice:'48 格中 24 格的 A 方向相反。54 个逻辑生成对应 50 份不同 PCM；源条件与目标条件不能混称同一身份模块。',
    cosy3:'生成 Mel / HiFT 的响应可能混入重建失真。当前运行未独立记录完整 ODE 步数及原生初态哈希，不能把该响应解释为纯身份贡献。',
    chatterbox:'T3 的 A1 是说话人投影与 173 行参考码嵌入组成的联合前缀。参考 Mel 的 8/8 格在两评价器中方向相反；重建变化也可能包含音质变化。',
    seedvc:'生成 Mel 有 1 格未通过内容门（WER 4/11），保留原点但均值仅用 7 格。当前未活跃的 narrow / AR 风格转换分支没有被测试。',
    voxcpm2:'第一种子的正常重复未复现，24 格探针被阻断，原因未知。结果仅来自第二种子，24 格中 16 格的 A 方向相反。C6 实际是首个 64→64 逐通道卷积。',
    fish_s2:'第一种子的正常重复未复现，24 格探针被阻断，原因未知。参考码嵌入在 10 张码本中分别扰动，组合后的总强度未知；快 LM 调用数也不等于被采样消费次数。',
    freevc:'加载阶段先后缺 torchvision 与 webrtcvad，没有生成任何克隆。这里展示已核对的架构与计划位置，所有模块效应均未知，不是零贡献。'
  };
  function buildTable(model){
    const body=el('r1-results-body');body.replaceChildren();
    model.sites.forEach(site=>{
      const tr=document.createElement('tr'),th=document.createElement('th');th.scope='row';
      const code=document.createElement('code');code.textContent=site.number;th.append(code,document.createTextNode(isZh()?site.name_zh:site.name_en));tr.append(th);
      const n=document.createElement('td');n.textContent=site.eligible_cells+' / '+site.planned_cells;tr.append(n);
      const calls=document.createElement('td');calls.textContent=range(site.actual_calls_range);tr.append(calls);
      ['D','A'].forEach(key=>{
        const td=document.createElement('td');
        ['ECAPA','Resemblyzer'].forEach(enc=>{
          const span=document.createElement('span'),value=site.metrics[enc][key].mean;
          span.textContent=value===null?unknown():value.toFixed(5);span.title=enc;
          if(value===null) span.className='r1-unknown';td.append(span);
        });tr.append(td);
      });body.append(tr);
    });
  }
  // The probe chart uses R1 data. The adjacent matrix uses independent condition swaps.
  // Responses refer to the R1 perturbation study, with no listening judgments.
  const probeResults = {
    seedvc: ['For all eight perturbations to the reference Mel, both verifiers scored the clone as less like the speaker.', '扰动参考 Mel 的 8 次测试中，两套评分器都认为克隆声与本人的相似度下降了。'],
    qwen3: ['In 28 of 48 tests, both verifiers scored the altered voice as closer to the speaker.', '48 次扰动中，有 28 次两套评分器都认为克隆声反而更像本人。'],
    f5: ['The combined input to the diffusion transformer was more sensitive than its output. Both were perturbed on the same 32 steps.', '同样在 32 个生成步骤上施加扰动，扩散模型的联合输入比主干输出更敏感。'],
    openvoice: ['Perturbing the source speech representation also moved the voice embedding. The verifiers disagreed on the direction in 24 of 48 tests overall.', '扰动源语音的内部表示也能改变输出声纹。全部 48 次测试中，两套评分器有 24 次判断方向相反。'],
    cosy3: ['Perturbing the generated Mel lowered average similarity on both verifiers. They disagreed on the reference Mel.', '扰动生成的 Mel，两套评分器测得的平均相似度都下降了。扰动参考 Mel，两者判断方向相反。'],
    chatterbox: ['In all eight reference-Mel tests, the verifiers disagreed on the direction of the similarity change.', '扰动参考 Mel 的 8 次测试中，两套评分器对相似度升降的判断次次相反。'],
    voxcpm2: ['One starting state passed the control check. The verifiers disagreed on the direction in 16 of 24 tests.', '只有一个随机起点通过对照检查。24 次测试中，两套评分器有 16 次判断方向相反。'],
    fish_s2: ['One starting state passed the control check. The verifiers disagreed on the direction in 12 of 24 tests.', '只有一个随机起点通过对照检查。24 次测试中，两套评分器有 12 次判断方向相反。'],
    freevc: ['The model failed to load for the random probes. The separate vector swap below did run.', '这轮随机扰动因模型加载失败而缺测。下方的向量互换实验已完成。']
  };
  const cellDescriptions = {
    code: ['Source code', '源码确认'], extra: ['Additional code evidence', '补充源码证据'],
    split: ['Analytical split', '分析分组'], na: ['Unassigned', '未标注']
  };
  const views = [...root.querySelectorAll('[data-probe-view]')];
  const matrixButtons = [...document.querySelectorAll('[data-tax-model]')];
  const swapPicker = el('swap-picker');
  let currentView = 'path';

  function showView(next, focus = false) {
    currentView = next;
    for (const button of views) {
      const on = button.dataset.probeView === next;
      button.setAttribute('aria-selected', String(on));
      button.tabIndex = on ? 0 : -1;
      el(button.getAttribute('aria-controls')).hidden = !on;
      if (on && focus) button.focus();
    }
    const path = next === 'path';
    el('probe-guide-text').hidden = !path;
    el('probe-forward').textContent = path ? (isZh()?'看模块响应 →':'See the response →') :
      (isZh()?'比较五类条件依赖 ↓':'Compare the five dependencies ↓');
  }
  views.forEach((button,i)=>{
    button.addEventListener('click',()=>showView(button.dataset.probeView));
    button.addEventListener('keydown',event=>{
      const idx={ArrowLeft:1-i,ArrowRight:1-i,Home:0,End:1}[event.key];
      if(idx===undefined)return;
      event.preventDefault();
      showView(views[idx].dataset.probeView,true);
    });
  });
  el('probe-forward').addEventListener('click',()=>{
    if(currentView==='path'){
      showView('response',true);
      views[1].closest('.probe-tray').scrollIntoView({block:'start'});
    } else {
      location.hash='reference-dependencies';
    }
  });

  function chooseModel(id) {
    const button = root.querySelector('[data-r1-model="'+id+'"]');
    if(button && !button.disabled) button.click();
    else if (validIds.includes(id)) {
      selected=id;
      renderEvidence(isZh());
      const url=new URL(location.href);
      url.searchParams.set('model',id);
      history.replaceState(null,'',url);
      document.dispatchEvent(new CustomEvent('cloneblock:modelchange',{detail:{model:id}}));
    }
  }
  for(const button of matrixButtons) button.addEventListener('click',()=>chooseModel(button.dataset.taxModel));
  swapPicker.addEventListener('change',()=>chooseModel(swapPicker.value));

  function node(name,cls,txt) {
    const x=document.createElement(name);
    x.className=cls;
    if(txt!==undefined)x.textContent=txt;
    return x;
  }
  function renderEvidence(zh) {
    const i=zh?1:0;
    const info=cases[selected];
    const isTriple=info.parts.length===7;
    const labels=info.labels[i];
    el('probe-route').textContent=info.paths[i];
    for (const [type, description] of Object.entries(cellDescriptions)) {
      for (const dot of document.querySelectorAll('.tax-map .tax-dot.'+type)) {
        dot.setAttribute('aria-label',description[i]);
      }
    }
    swapPicker.value=selected;
    showView(currentView);
    for(const b of matrixButtons) {
      const active=b.dataset.taxModel===selected;
      b.setAttribute('aria-pressed',String(active));
      b.closest('tr').classList.toggle('tax-current',active);
    }
    const caption=node('div','swap-claim');
    caption.append(node('span','swap-type',isTriple?(zh?'三路互换':'Three-group swaps'):(zh?'单向量互换':'Single-vector swap')),
      node('h4','swap-name',info.name),node('p','swap-observation',info.description[i]));
    const graph=node('div','swap-graph');
    graph.append(node('div','swap-legend',zh?'换入的条件':'Conditions swapped'),node('div','swap-count',zh?'转向次数 / 可判方向':'Shifts / eligible directions'));
    for(const part of info.parts) {
      const [hits,n]=part.value;
      const full=isTriple && part.indices.length===3;
      const item=node('div', 'swap-line'+(full?' swap-all':''));
      const name=node('span','swap-label');
      if (isTriple) name.append(node('code','swap-code',labels.map((_,idx)=>part.indices.includes(idx)?'1':'0').join('')));
      const desc=full?(zh?'三路全换':'All three'):part.indices.map(x=>labels[x]).join(' + ');
      name.append(node('span','swap-terms',desc));
      const track=node('span','swap-track');
      track.setAttribute('aria-hidden','true');
      const fill=node('i','swap-fill');
      fill.style.width=100*hits/n+'%';
      track.append(fill);
      item.append(name,track,node('strong','swap-number',hits+'/'+n));
      graph.append(item);
    }
    el('swap-result').replaceChildren(caption,graph);
    root.querySelector('.r1-scope').setAttribute('aria-label',zh?'实验范围':'Experiment scope');
  }


  function render(){
    if(!dataset) return renderEvidence(isZh());
    const model=dataset.models.find(m=>m.id===selected),zh=isZh();
    root.querySelectorAll('input[name=r1-metric]').forEach(input=>{input.checked=input.value===metric;input.disabled=false;});
    root.querySelector('.r1-explorer').setAttribute('aria-busy','false');
    root.querySelectorAll('[data-r1-model]').forEach(b=>{b.disabled=false;b.setAttribute('aria-pressed',String(b.dataset.r1Model===selected));});
    el('r1-model-name').textContent=cases[selected].name;
    const kind=model.kind==='VC'?'VC':(zh?'参考条件 TTS':'Reference-conditioned TTS');
    el('r1-kind').textContent=kind;
    el('r1-model-status').textContent=zh?`${kind} · 实际生成 ${model.generation_actual}/${model.generation_planned} · 自动合格扰动 ${model.eligible_perturbations}/${model.planned_perturbations}`:`${kind} · ${model.generation_actual}/${model.generation_planned} generated · ${model.eligible_perturbations}/${model.planned_perturbations} automatically eligible`;
    el('r1-model-insight').textContent=probeResults[selected][zh?1:0];
    el('r1-model-caution').textContent=zh?cautionsZh[selected]:model.caution_en;
    const architecture=base+'architectures/'+selected+'.svg';
    el('r1-architecture-link').href=architecture;el('r1-architecture-image').src=architecture;
    el('r1-architecture-image').alt=zh?model.name+' 原生架构与 R1 干预边界':model.name+' native architecture and R1 probe boundaries';
    const chart=base+'charts/'+selected+'-'+metric.toLowerCase()+'.svg';
    el('r1-chart-link').href=chart;el('r1-chart-image').src=chart;
    el('r1-chart-image').alt=model.name+(metric==='A'?' target-similarity drop A':' voice movement D')+' under ECAPA and Resemblyzer; eligible means, executed points and observed ranges';
    buildTable(model);
    renderEvidence(zh);
    const pages=model.report_pages;
    el('r1-data-status').textContent=zh?`来源：R1 模块实验报告，第 ${pages.results}–${pages.architecture} 页。`:`Source: R1 module study, pp. ${pages.results}–${pages.architecture}.`;
    document.dispatchEvent(new CustomEvent('cloneblock:modelchange',{detail:{model:selected}}));
  }
  root.querySelectorAll('[data-r1-model]').forEach(button=>button.addEventListener('click',()=>{
    selected=button.dataset.r1Model;render();
    const url=new URL(location.href);url.searchParams.set('model',selected);history.replaceState(null,'',url);
  }));
  root.querySelectorAll('input[name=r1-metric]').forEach(input=>input.addEventListener('change',()=>{if(input.checked){metric=input.value;render();}}));
  document.addEventListener('cloneblock:languagechange',render);
  renderEvidence(isZh());
  el('r1-data-status').textContent=isZh()?'正在载入已核对的数据…':'Loading verified data…';
  fetch(base+'results.json').then(response=>{if(!response.ok)throw new Error('Results unavailable');return response.json();}).then(data=>{
    if(data.schema!=='cloneblock_module_sensitivity_R1_public_v1'||data.models.length!==9)throw new Error('Invalid results');
    dataset=data;render();
  }).catch(()=>{
    root.querySelector('.r1-explorer').setAttribute('aria-busy','false');
    el('r1-data-status').textContent=isZh()?'交互数据暂未加载；可使用“九模型架构图集”查看完整静态结果。':'Interactive data could not load. Use “All nine architecture diagrams” above for the complete static results.';
  });
})();
