(() => {
  'use strict';
  const root=document.getElementById('transfer-design');
  if(!root) return;
  const c=Math.sqrt(3)/2;
  const examples={
    aligned:{a:[c,-.5],b:[c,.5],receiver:[c,.1],direction:[1,0],gain:c,receiverGain:c,title:["One step helps both.", "同一步，两边都受益。"],body:["Moving right helps both sources. The new model lies between them and benefits too.", "往右走，两个源模型都受益。新模型落在灰线上，也能跟着受益。"]},
    conflict:{a:[1,0],b:[-1,0],receiver:null,direction:[0,0],gain:0,receiverGain:null,title:["The two directions cancel.", "往哪边走，都会牺牲另一边。"],body:["One score rises as the other falls. The best shared gain here is zero.", "一个向左，另一个向右。让两边同时提高的最好结果是零。"]},
    uncovered:{a:[c,-.5],b:[c,.5],receiver:[-.5,c],direction:[1,0],gain:c,receiverGain:-.5,title:["The new model pulls away.", "两个源模型都受益，新模型却反向。"],body:["Moving right helps both sources. The new model points left, so its score drops.", "往右走，两个源模型都受益。新模型更偏向左，分数反而下降。"]}
  };
  let selected='aligned';
  const el=id=>document.getElementById(id),zh=()=>document.documentElement.lang==='zh-CN';
  const point=v=>[270+v[0]*145,205-v[1]*145];
  function vector(id,value,labelId,label){
    const line=el(id),text=el(labelId);
    if(!value){line.setAttribute('visibility','hidden');text.setAttribute('visibility','hidden');return;}
    const [x,y]=point(value);line.setAttribute('visibility','visible');line.setAttribute('x2',x);line.setAttribute('y2',y);
    text.setAttribute('visibility','visible');text.textContent=label;
    const left=value[0]<-.2;text.setAttribute('text-anchor',left?'end':'start');text.setAttribute('x',x+(left?-12:12));
    text.setAttribute('y',y+(value[1]>.25?-10:20));
  }
  function render(){
    const e=examples[selected],i=zh()?1:0;
    root.querySelectorAll('[data-td-case]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.tdCase===selected)));
    vector('td-source-a',e.a,'td-label-a',i?'源模型 1':'Source 1');
    vector('td-source-b',e.b,'td-label-b',i?'源模型 2':'Source 2');
    vector('td-receiver-vector',e.receiver,'td-label-receiver',i?'新模型':'Receiver');
    vector('td-selected-step',selected==='conflict'?null:e.direction,'td-label-step',i?'共享步长':'Shared step');
    if(selected!=='conflict'){el('td-label-step').setAttribute('x','427');el('td-label-step').setAttribute('y','226');el('td-label-step').setAttribute('text-anchor','start');}
    if(selected==='aligned'){el('td-label-receiver').setAttribute('y','180');}
    if(selected==='conflict'){el('td-label-a').setAttribute('y','185');el('td-label-b').setAttribute('y','185');}
    const p=point(e.a),q=point(e.b),hull=el('td-source-hull');hull.setAttribute('x1',p[0]);hull.setAttribute('y1',p[1]);hull.setAttribute('x2',q[0]);hull.setAttribute('y2',q[1]);
    el('td-case-title').textContent=e.title[i];el('td-case-body').textContent=e.body[i];
    el('td-common-value').textContent=e.gain.toFixed(3);
    el('td-receiver-value').textContent=e.receiverGain===null?'—':e.receiverGain.toFixed(3);
    el('td-receiver-value').className=e.receiverGain<0?'td-negative':'td-positive';
    el('td-geometry-description').textContent=e.title[i]+' '+e.body[i];
  }
  root.querySelectorAll('[data-td-case]').forEach(button=>button.addEventListener('click',()=>{selected=button.dataset.tdCase;render();}));
  document.addEventListener('cloneblock:languagechange',render);
  render();
})();
