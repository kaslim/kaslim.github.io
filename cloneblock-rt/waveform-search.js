(() => {
  'use strict';
  const root=document.getElementById('waveform-search');
  if(!root) return;
  const models={
    seedvc:{name:'Seed-VC v2',formula:'Cref(x) = {style vector, reference codes, reference Mel}',zh:'Cref(x) = {风格向量，参考码条件，参考 Mel}',focus:['R1 highlighted the reference Mel at A4. The same WAV supplies style and reference codes. We extracted all three together.','R1 指向参考 Mel（A4）。同一份 WAV 还决定风格与参考码，我们一并提取三路条件。'],limit:['Source-content A3 is fixed. Generated Mel C5 is a downstream result, not a reference condition we can freely replace.','源内容 A3 保持固定。生成 Mel C5 是下游结果，不是可以自由替换的参考条件。']},
    f5:{name:'F5-TTS',formula:'Cref(x) = {reference Mel + native reference mask}',zh:'Cref(x) = {参考 Mel 及其原生参考区域组织}',focus:['F5 has no separate speaker vector. Its sensitive joint input B3 combines reference Mel with text and the current generation state.','F5 没有独立说话人向量。敏感的联合输入 B3 同时包含参考 Mel、文字和当前生成状态。'],limit:['Editing x changes the reference features; it does not grant independent control of text, the initial noise or the complete B3 tensor.','修改 x 可以改变参考特征，但不能独立控制文字、初始噪声或整个 B3 张量。']},
    qwen3:{name:'Qwen3-TTS',formula:'Cref(x) = {speaker g, reference codec Q + context}',zh:'Cref(x) = {说话人向量 g，参考语音码 Q 及上下文}',focus:['Qwen3-TTS extracts the speaker vector and speech codes separately from one WAV. The decoder reuses the reference codes.','完整上下文克隆从同一份 WAV 分别提取说话人向量与语音码，解码器还会复用这些参考码。'],limit:['The text projection stays fixed. Continuous changes before quantization do not guarantee changes in the actual reference tokens.','文本投影保持固定。量化前的连续特征发生变化，实际参考码仍可能不变。']},
    openvoice:{name:'OpenVoice V2',formula:'Cref(x) = {target speaker g: 256 values}',zh:'Cref(x) = {目标说话人 g：256 个数}',focus:['Target g enters the reverse Flow. In the fixed zero_g setting, its effect reaches the waveform generator through the converted latent.','目标 g 进入逆向 Flow。在固定 zero_g 设置下，它通过转换后的潜变量影响波形生成器。'],limit:['The other person’s source audio, source g and source posterior remain fixed. They are not editable through the target reference x.','另一人的源语音、源 g 与源后验保持固定，不能通过目标参考 x 直接修改。']},
    cosy3:{name:'CosyVoice 3',formula:'Cref(x) = {reference codes, normalized speaker condition, reference Mel}',zh:'Cref(x) = {参考码，归一化说话人条件，参考 Mel}',focus:['The LM and Flow consume different reference paths. Preserve the native normalization, masks and prompt organization when re-extracting the bundle.','LM 与 Flow 使用不同参考路径。重提取条件包时保留原生归一化、掩码与提示结构。'],limit:['R1 A4 perturbed the generated target region of the content condition. That region is downstream; it is not an independently editable reference input.','R1 的 A4 扰动的是内容条件中的目标生成区域。它属于下游响应，不是可独立编辑的参考输入。']},
    chatterbox:{name:'Chatterbox Turbo',formula:'Cref(x) = {T3 joint prefix, S3Gen speaker condition, reference Mel}',zh:'Cref(x) = {T3 联合前缀，S3Gen 说话人条件，参考 Mel}',focus:['T3 and S3Gen use different summaries of the same recording. A valid candidate must supply all of them through the normal WAV frontend.','T3 和 S3Gen 使用同一录音的不同摘要。合格候选必须经正常 WAV 前端同时产生这些条件。'],limit:['The joint prefix is not a pure speaker vector. R1 A4 changes the target content region; generated Mel and HiFT remain downstream.','联合前缀不是纯说话人向量。R1 的 A4 改变目标内容区域；生成 Mel 与 HiFT 都属于下游。']},
    voxcpm2:{name:'VoxCPM2',formula:'Cref(x) = {isolated-reference latents, continuation-reference latents}',zh:'Cref(x) = {独立参考潜变量，续写参考潜变量}',focus:['The same WAV forms two reference packages with different padding, masks and positions. They are coupled views of one recording.','同一 WAV 形成两份填充、掩码和使用位置不同的参考包；它们是同一录音的耦合表示。'],limit:['Semantic/residual projections and local DiT are downstream responses. Only one random start passed the R1 control.','语义／残差投影和局部 DiT 都是下游响应。R1 中只有一个起点通过控制检查。']},
    fish_s2:{name:'Fish S2 Pro',formula:'Cref(x) = {actual discrete reference codes + native text context}',zh:'Cref(x) = {实际离散参考码及原生文字上下文}',focus:['A waveform change must survive the codec and its quantizer to alter the prompt actually consumed by the language model.','波形变化必须经过音频编解码器与量化器，才能改变语言模型实际读取的提示。'],limit:['Pre-quantization z is a proposal signal, not the consumed prompt itself. Fixed correct text cannot be changed to manufacture an effect.','量化前 z 是提案信号，不等于实际消费的提示。正确文字保持固定，不通过改文字制造效果。']},
    freevc:{name:'FreeVC',formula:'Cref(x) = {target speaker g: 256 values}',zh:'Cref(x) = {目标说话人 g：256 个数}',focus:['The reverse flow and the waveform generator share one target vector g.','逆向流与波形生成器共用目标向量 g。'],limit:['R1 produced no FreeVC audio. The listening sample comes from a separate study.','R1 未生成 FreeVC 音频。听评样本来自独立实验。']}
  };
  const observations = {
  "seedvc": {
    "band": "1.002×",
    "swaps": "4/4",
    "title": [
      "Reference Mel, style and codes",
      "参考 Mel、风格与语音码"
    ],
    "finding": [
      "Seed-VC v2 and CosyVoice 3 matched on all 617 CAMPPlus tensors after folding batch normalization. Their reference Mel paths still feed different generators.",
      "Seed-VC v2 与 CosyVoice 3 的 CAMPPlus 分支在折叠批归一化后，617 个张量全部等价。两套系统仍把参考 Mel 交给不同的生成器。"
    ]
  },
  "cosy3": {
    "band": "0.991×",
    "swaps": "6/6",
    "title": [
      "One encoder, several paths",
      "一个编码器，多条路径"
    ],
    "finding": [
      "The speaker branch matched Seed-VC v2 on 485 tensors directly and 132 after folding. The model still combines that vector with codes and Mel frames tied to the same prompt.",
      "说话人分支与 Seed-VC v2 有 485 个张量直接一致，另有 132 个折叠后等价。生成时，向量仍要与同一参考录音的语音码、Mel 帧一起使用。"
    ]
  },
  "f5": {
    "band": "201.708×",
    "swaps": "6/6",
    "title": [
      "Mel components act together",
      "Mel 分量共同起效"
    ],
    "finding": [
      "Only 1/6 swaps met the strict internal criterion when we exchanged low-order dynamics alone. Adding the long-term mean raised that count to 5/6. A projection onto one direction misses other low-order changes.",
      "只换低阶动态包络，6 次内部互换中有 1 次通过严格判据。加上长期均值后，升至 5/6。即使在低阶子空间里，单一投影也会漏掉其他方向。"
    ]
  },
  "chatterbox": {
    "band": "1.150×",
    "swaps": "4/4",
    "title": [
      "Two encodings of one recording",
      "同一录音的两套表示"
    ],
    "finding": [
      "In the native WAV comparison, all four verifiers favored the Chatterbox-specific file over the joint file for 11/12 speakers. We evaluated the whole prefix and synthesis path together.",
      "在原生 WAV 比较中，12 人里有 11 人得到四套评分器一致的结论，Chatterbox 专用文件比联合文件更能降低声纹相似度。这是前缀和合成路径共同作用的结果。"
    ]
  },
  "voxcpm2": {
    "band": "1.004×",
    "swaps": "4/4",
    "title": [
      "Two views of one recording",
      "同一录音的两条参考路径"
    ],
    "finding": [
      "For 11 speakers with complete scores, the dedicated file’s advantage over the joint file changed sign across verifiers. The median difference was -0.046 on WeSpeaker and +0.014 on WavLM-SV. Neither survived correction.",
      "在评分完整的 11 位说话人中，专用与联合文件的声纹降幅之差随评分器改变方向。WeSpeaker 的配对差中位数为 -0.046，WavLM-SV 为 +0.014，两者校正后均未达到显著。"
    ]
  },
  "fish_s2": {
    "band": "0.931×",
    "swaps": "6/6",
    "title": [
      "Earlier codes constrain later codes",
      "前级码约束后级码"
    ],
    "finding": [
      "Fish S2 Pro quantizes a residual at each successive stage. Swapping the full code bundle changed identity under the internal criterion. Editing a WAV requires the quantizer to produce a consistent sequence again.",
      "Fish S2 Pro 逐级量化上一层留下的残差。整体互换参考码能触发内部身份判据。改动 WAV 时，每一级都要接着上一级重新计算。"
    ]
  },
  "qwen3": {
    "band": "0.674×",
    "swaps": "4/4",
    "title": [
      "Nearly equal distances. Different similarity drops.",
      "向量几乎等距，声纹响应相差很大。"
    ],
    "finding": [
      "Two internal swaps on p043 differed by 0.000745 in cosine distance. The corresponding WeSpeaker drops differed by 0.578. Cosine distance alone could not predict the response.",
      "在 p043 的两次内部互换中，向量余弦距离仅差 0.000745，生成端 WeSpeaker 相似度降幅却相差 0.578。只看距离，无法预测哪次变化更大。"
    ]
  },
  "freevc": {
    "band": "1.000×",
    "swaps": null,
    "title": [
      "FreeVC listening test",
      "FreeVC 盲听结果"
    ],
    "finding": [
      "One listener rated FreeVC clip G026 at 2/5 for identity and 5/5 for naturalness. Its ECAPA similarity was 0.457.",
      "一位听者给 FreeVC 样本 G026 的身份打 2 分、自然度打 5 分（满分 5 分），ECAPA 相似度为 0.457。"
    ]
  },
  "openvoice": {
    "band": "0.580×",
    "swaps": null,
    "title": [
      "The target enters the reverse flow",
      "目标向量进入逆向流"
    ],
    "finding": [
      "On 12 speakers, the gradient norm after a 16 kHz relay was 0.580 times the direct-path norm at the median. FreeVC’s ratio was 1.000. Equal vector lengths hid different sensitivity to the audio path.",
      "在 12 位说话人上，16 kHz 中转后相对直转的梯度范数比中位数为 0.580，FreeVC 为 1.000。两者向量一样长，对重采样的敏感度却不同。"
    ]
  }
};
  const stages = [
  {
    "title": [
      "Find a path the recording can change.",
      "找到录音能改变的路径。"
    ],
    "body": [
      "F5 reads a 100-channel reference Mel spectrogram. We separated its time average, low-order dynamics and finer detail, then swapped these components inside the model.",
      "F5 读取 100 通道的参考 Mel 频谱。我们把它拆成长期均值、低阶动态和细谱，分别在模型内部互换。"
    ],
    "note": [
      "Internal swaps · Low-order dynamics alone passed 1/6 times. All three together passed 6/6.",
      "内部互换 · 只换低阶动态通过 1/6，三路一起换通过 6/6。"
    ],
    "lit": [
      "condition"
    ]
  },
  {
    "title": [
      "Give both files the same noise budget.",
      "让两份候选使用相同的噪声预算。"
    ],
    "body": [
      "At 20 dB we compared the file optimized for F5 alone (HF) with a joint file (J) drawn from F5, VoxCPM2, Chatterbox and Qwen. We reloaded the saved WAVs to measure their projection on the F5 objective.",
      "在 20 dB 下，我们比较了 F5 专用文件（HF）和四模型联合文件（J）。后者综合了 F5、VoxCPM2、Chatterbox 与 Qwen 的方向。两份文件都保存后重读，再测 F5 代理投影。"
    ],
    "note": [
      "Median projection · HF 0.759  /  J 0.568. The proxy picked HF.",
      "投影中位数 · HF 为 0.759，J 为 0.568。代理选中 HF。"
    ],
    "lit": [
      "wave"
    ]
  },
  {
    "title": [
      "Run the cloner and check the ordering.",
      "生成克隆，再看排序。"
    ],
    "body": [
      "For each speaker we matched 2 texts and 2 random starts. We compared the drop in similarity to the speaker relative to a clone made from the original. Experiment 2 completed 960 native runs across four systems, with scores available for 958.",
      "每人配对 2 条文本和 2 个随机起点，分别以原音克隆为基准测量声纹相似度降幅。实验二在四个模型上共完成 960 次原生生成，958 次评分可用。"
    ],
    "note": [
      "On F5 · All four verifiers favored J for 10/12 speakers. The ranking flipped.",
      "F5 实测 · 12 人中有 10 人出现排序反转，四套评分器一致支持 J。"
    ],
    "lit": [
      "wave",
      "condition",
      "generator"
    ]
  },
  {
    "title": [
      "Ask a listener about both ends.",
      "把输入和输出都交给听者。"
    ],
    "body": [
      "In a separate blind pilot, one listener rated inputs and clones independently. We checked the original clone first, then asked whether the treated clone sounded natural and like a different speaker.",
      "在独立的先导盲听中，一位听者分别给输入与克隆打分。先看原音克隆是否合格，再看处理后克隆能否既自然，又明显不像本人。"
    ],
    "note": [
      "Pilot · 11/34 eligible outputs met both conditions. 0/31 treated inputs passed naturalness.",
      "先导听评 · 合格基线下 11/34 个处理输出自然且像异人，输入自然度却只有 0/31 通过。"
    ],
    "lit": [
      "output"
    ]
  }
];
  let selected=new URLSearchParams(location.search).get('model')||'seedvc',step=0;
  if(!Object.hasOwn(models,selected)) selected='seedvc';
  const el=id=>document.getElementById(id),zh=()=>document.documentElement.lang==='zh-CN';

  const picker=el('wfs-switch');
  const r1Buttons=Array.from(document.querySelectorAll('[data-r1-model]'));
  function describeImages(){
    const isZh=zh();
    const state=document.querySelector('input[name="condition-state"]:checked').value;
    const states={clean:['original','原音'],candidate:['candidate','候选'],donor:['target','目标']};
    for(const id of ['openvoice','freevc']){
      const name=id==='openvoice'?'OpenVoice':'FreeVC';
      el('condition-'+id).alt=isZh ? name+' '+states[state][1]+'条件的 256 个数值' : name+' '+states[state][0]+' condition, 256 values';
    }
    if(isZh){
      const key=document.querySelector('input[name=r1-metric]:checked')?.value;
      el('r1-chart-image').alt=models[selected].name+' · '+(key==='D'?'声纹移动量 D':'目标相似度降幅 A')+'，ECAPA 与 Resemblyzer 的合格均值、执行点与范围';
    }
  }
  function render(){
    const isZh=zh(),m=models[selected],s=stages[step],i=isZh?1:0;
    el('wfs-model-name').textContent=m.name;
    el('wfs-condition-formula').textContent=isZh?m.zh:m.formula;
    el('wfs-model-focus').textContent=m.focus[i];el('wfs-path-limit').textContent=m.limit[i];
    const entry=observations[selected];
    picker.value=selected;
    picker.disabled=false;
    el('dec-ratio').textContent=entry.band;
    el('dec-swaps').textContent=entry.swaps || (isZh?'单向量':'Single vector');
    el('dec-criterion').textContent=entry.swaps
      ? (isZh?'三路条件全换 · 内部互换通过次数 / 总次数':'All three paths · strict passes / internal swaps')
      : (isZh?'独立测量 · 未纳入三路互换':'Separate test · outside the three-way swaps');
    el('wfs-finding').textContent=entry.title[i];
    el('wfs-observed').textContent=entry.finding[i];
    el('wfs-swap').hidden=selected!=='qwen3';
    el('wfs-observation').textContent=s.note[i];
    el('mixture-wave').setAttribute('aria-label',isZh?'六条已保存扰动方向的线性组合预览':'Visual mixture of six saved perturbation directions');
    for(const [q,en,cn] of [
      ['.wfs-stages','Four experimental checks','四步实验复核'],
      ['.wfs-pipeline','From a saved recording to matched clones','从保存录音到配对克隆'],
      ['.r1-model-picker','Choose a model','选择模型'],
      ['.td-local-nav','Proposal and evidence','提案与实证导航']
    ]) document.querySelector(q).setAttribute('aria-label',isZh?cn:en);
    describeImages();
    el('wfs-step-number').textContent=String(step+1).padStart(2,'0');
    el('wfs-step-title').textContent=s.title[i];el('wfs-step-body').textContent=s.body[i];
    root.querySelectorAll('[data-wfs-stage]').forEach(button=>button.setAttribute('aria-pressed',String(Number(button.dataset.wfsStage)===step)));
    root.querySelectorAll('[data-wfs-node]').forEach(node=>node.dataset.lit=String(s.lit.includes(node.dataset.wfsNode)));
    el('wfs-next').textContent=step===3?(isZh?'回到选路径 ↻':'Back to the path ↻'):(isZh?'下一步 →':'Next step →');
  }
  picker.addEventListener('change',()=>{
    const choice=r1Buttons.find(b=>b.dataset.r1Model===picker.value);
    if(choice && !choice.disabled) choice.click();
    else {
      selected=picker.value;
      const url=new URL(location.href);
      url.searchParams.set('model',selected);
      history.replaceState(null,'',url);
      render();
    }
  });
  document.querySelectorAll('input[name="condition-state"]').forEach(input=>input.addEventListener('change',describeImages));
  root.querySelectorAll('[data-wfs-stage]').forEach(button=>button.addEventListener('click',()=>{step=Number(button.dataset.wfsStage);render();}));
  el('wfs-next').addEventListener('click',()=>{step=(step+1)%stages.length;render();});
  document.addEventListener('cloneblock:languagechange',render);
  document.addEventListener('cloneblock:modelchange',event=>{if(Object.hasOwn(models,event.detail?.model)){selected=event.detail.model;render();}});
  render();
})();
