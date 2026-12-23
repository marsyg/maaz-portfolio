// Small local demonstrations. No project credentials or external compute required.
function labs(id) {
  const root = document.querySelector('#example');
  root.replaceChildren();
  return {tracediff: traceLab, volid: editorLab, onlydraw: drawLab}[id](root);
}

function traceLab(root){
  root.innerHTML = `
    <div class="toolbar"><b>Checkout trace</b><button id="replay">Replay</button></div>
    <div class="trace">
      <label>Change <select id="fault"><option value="4">Charge → 500</option><option value="2">Inventory → 404</option><option value="5">Receipt → 503</option><option value="-1">IDs only</option></select></label>
      <svg viewBox="0 0 400 193" aria-label="Execution tree showing checkout, cart and payment calls" role="img"></svg>
      <label><input type="checkbox" id="filter-noise" checked> Ignore request IDs</label>
      <output role="status"></output>
      <div class="trace-log"></div>
    </div>
    <div class="caption">Each run gets new IDs. Pick a failure to see which branches the comparison can skip.</div>`;
  const q=s=>root.querySelector(s);
  const nodes=[['Checkout',200,24,-1],['Cart',98,91,0],['Inventory',49,161,1],['Payment',302,91,0],['Charge',251,161,3],['Receipt',350,161,3],['Price',148,161,1]];
  const children=nodes.map((_,i)=>nodes.flatMap((n,j)=>n[3]===i?[j]:[]));
  function run(){
    const fault=Number(q('select').value), filter=q('input').checked;
    const status=i=>i===fault?({2:404,4:500,5:503})[i]:200;
    // Canonical strings stand in for subtree hashes in this seven-node example.
    function signature(i,after){
      return [i,after?status(i):200,filter?'':after?'B':'A',children[i].map(j=>signature(j,after)).join('/')].join('|');
    }
    const visited=new Set(), changes=[];
    function visit(i){
      visited.add(i);
      if(signature(i,false)===signature(i,true))return;
      if(status(i)!==200||!filter)changes.push(i);
      children[i].forEach(visit);
    }
    visit(0);
    const svg=q('svg');
    svg.innerHTML=nodes.map(([,x,y,p],i)=>{
      if(p<0)return '';
      const [,px,py]=nodes[p];
      return `<path d="M${px} ${py} V${(py+y)/2} H${x} V${y}" fill="none" stroke="${visited.has(i)?'#ff965c':'#5a5752'}" stroke-width="2"/>`;
    }).join('')+nodes.map(([name,x,y],i)=>{
      const fill=i===fault?'#ff854a':visited.has(i)?'#faf4e7':'#484642';
      return `<g transform="translate(${x},${y})"><rect x="-45" y="-16" width="90" height="32" rx="6" fill="${fill}"/><text text-anchor="middle" y="4" fill="${visited.has(i)?'#191919':'#fff'}">${name}</text></g>`;
    }).join('');
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
      svg.querySelectorAll('g').forEach((g,i)=>g.animate([{opacity:.25},{opacity:1}],{duration:210,delay:nodes[i][2]*2,fill:'backwards'}));
    }
    q('output').textContent=visited.size+' visited  /  '+(nodes.length-visited.size)+' skipped  /  '+changes.length+' changed';
    q('.trace-log').textContent=changes.map(i=>nodes[i][0]+'   '+(i===fault?'200 → '+status(i):'ID only')).join('\n')||'No meaningful changes.';
  }
  q('select').onchange=q('input').onchange=q('button').onclick=run;run();
}

function editorLab(root){
  const initial={
    'index.html':'<article>\n  <small>DELHI · IN</small>\n  <h1>Hello, world!</h1>\n</article>',
    'style.css':'article {\n  background: #d4bcfc;\n  color: #281747;\n  padding: 28px;\n  border-radius: 16px;\n  font: 16px system-ui;\n}\nh1 { margin: 8px 0 0; }'
  };
  let files={...initial},active='index.html',timer,renderFrame;
  root.innerHTML=`<div class="toolbar"><b>Browser editor</b><button id="reset-editor">Reset</button></div>
    <div class="edit"><div class="filetabs"><button>index.html</button><button>style.css</button></div>
    <textarea aria-label="File contents" spellcheck="false" autocapitalize="off" maxlength="8000"></textarea>
    <div class="status"><span>Local preview</span><output role="status"></output></div></div>
    <iframe sandbox="" title="Live HTML and CSS preview" referrerpolicy="no-referrer"></iframe>
    <div class="caption">Edit both files. The preview redraws immediately. After 1.2 seconds of quiet, the editor saves a draft on this device.</div>`;
  const area=root.querySelector('textarea'), state=root.querySelector('output');
  const tabs=[...root.querySelectorAll('.filetabs button')];
  const key='ma2-volid-draft';
  state.textContent='Ready';
  try {
    const draft=JSON.parse(localStorage.getItem(key));
    if(draft&&Object.keys(files).every(k=>typeof draft[k]==='string')){
      files=draft;state.textContent='Draft restored';
    }
  }catch{}
  function paint(){
    // Replace the preview so edits never become browser Back entries.
    const previous=root.querySelector('iframe');
    const frame=previous.cloneNode(false);
    const template=document.createElement('template');
    template.innerHTML=files['index.html'];
    const doc=template.content;
    doc.querySelectorAll('script,iframe,object,embed,base,link,meta,form,svg,video,audio,img,style').forEach(el=>el.remove());
    for(const el of doc.querySelectorAll('*')){
      for(const a of [...el.attributes])if(!['id','class','style'].includes(a.name))el.removeAttribute(a.name);
    }
    frame.srcdoc=`<!doctype html><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'"><style>body{margin:16px;overflow-wrap:anywhere}${files['style.css'].replaceAll('<','')}</style>`+template.innerHTML;
    previous.replaceWith(frame);
  }
  function load(name){
    active=name;area.value=files[name];
    tabs.forEach(t=>t.setAttribute('aria-pressed',t.textContent===name));
  }
  function save(){
    clearTimeout(timer);timer=null;
    try{localStorage.setItem(key,JSON.stringify(files));state.textContent='Draft saved'}
    catch{state.textContent='Session only'}
  }
  area.oninput=()=>{
    files[active]=area.value;
    cancelAnimationFrame(renderFrame);renderFrame=requestAnimationFrame(paint);
    clearTimeout(timer);state.textContent='Waiting for pause…';timer=setTimeout(save,1200);
  };
  tabs.forEach(t=>t.onclick=()=>load(t.textContent));
  root.querySelector('#reset-editor').onclick=()=>{files={...initial};load('index.html');paint();save()};
  load(active);paint();
  return ()=>{if(timer)save();cancelAnimationFrame(renderFrame)};
}

function drawLab(root){
  root.innerHTML=`<div class="toolbar"><b>Drawing board</b><button id="undo">Undo</button><button id="redo">Redo</button><button id="reset-board">Reset</button></div>
    <div class="draw-tools"><button data-mode="move">Move</button><button data-mode="pen">Pen</button><button data-mode="guide">Align ink</button><button id="add-node">+ Shape</button></div>
    <div class="board"><svg viewBox="0 0 480 300" preserveAspectRatio="none" aria-hidden="true"></svg></div>
    <div class="board-footer"><button id="share-board" aria-pressed="false">Sync tabs</button><span role="status"></span><button id="export">Save SVG</button></div>
    <div class="caption">Move a shape by dragging or using arrow keys. Each new shape connects to the last. Align ink snaps a stroke to the nearest ruled line. Enable sync in two tabs to share this board locally.</div>`;
  const q=s=>root.querySelector(s);
  const board=q('.board'), svg=q('.board svg');
  const start=()=>({boxes:[[102,93],[365,196]],ink:[]});
  let data=start(), mode='move',drag,channel,prev=[],next=[],selected=-1;
  const snapshot=()=>JSON.stringify(data);
  const guide=()=>mode==='guide'?Array.from({length:6},(_,i)=>'<path d="M0 '+(i*50+25)+'h480" stroke="#779fdf" stroke-dasharray="3 4"/>').join(''):'';
  const names=['Client','Server','Queue','Worker','Cache','Store'];
  const bound=(n,a,b)=>Math.min(b,Math.max(a,n));
  function render(){
    let lines='';
    for(let i=1;i<data.boxes.length;i++){
      const [x,y]=data.boxes[i-1],[u,v]=data.boxes[i];
      lines+='<path stroke="#2358ce" stroke-width="3" fill="none" d="M'+x+' '+y+' C'+(x+u)/2+' '+y+' '+(x+u)/2+' '+v+' '+u+' '+v+'"/>';
    }
    svg.innerHTML=guide()+lines+data.ink.map(points=>'<polyline fill="none" stroke="#171e35" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round" points="'+points.map(p=>p.join(',')).join(' ')+'"/>').join('');
    const old=[...board.querySelectorAll('button')];
    old.slice(data.boxes.length).forEach(el=>el.remove());
    data.boxes.forEach(([x,y],i)=>{
      const el=old[i]||document.createElement('button');
      el.textContent=names[i];el.dataset.index=i;el.style.left=x/4.8+'%';el.style.top=y/3+'%';
      el.setAttribute('aria-pressed',i===selected);el.disabled=mode!=='move';
      if(!old[i])board.append(el);
    });
    q('#undo').disabled=!prev.length;q('#redo').disabled=!next.length;
    q('#add-node').disabled=data.boxes.length===names.length;
  }
  function send(){channel?.postMessage(data)}
  function record(before){
    if(before!==snapshot()){prev.push(before);if(prev.length>36)prev.shift();next=[];send()}
    render();
  }
  function historyStep(a,b){
    if(!a.length)return;
    b.push(snapshot());data=JSON.parse(a.pop());selected=-1;render();send();
  }
  q('#undo').onclick=()=>historyStep(prev,next);
  q('#redo').onclick=()=>historyStep(next,prev);
  q('#reset-board').onclick=()=>{const before=snapshot();data=start();selected=-1;record(before)};
  function choose(m){
    mode=m;selected=-1;
    root.querySelectorAll('[data-mode]').forEach(el=>el.setAttribute('aria-pressed',el.dataset.mode===mode));
    board.classList.toggle('inking',mode!=='move');render();
  }
  root.querySelectorAll('[data-mode]').forEach(el=>el.onclick=()=>choose(el.dataset.mode));
  q('#add-node').onclick=()=>{
    const before=snapshot();data.boxes.push([[365,55],[90,238],[240,155],[238,265]][data.boxes.length-2]);choose('move');record(before);
  };
  function point(e){
    const b=board.getBoundingClientRect();
    return [Math.round((e.clientX-b.left)*480/b.width),Math.round((e.clientY-b.top)*300/b.height)];
  }
  function place(i,x,y){data.boxes[i]=[bound(x,64,416),bound(y,28,272)]}
  board.onkeydown=e=>{
    const d={ArrowUp:[0,-10],ArrowDown:[0,10],ArrowLeft:[-10,0],ArrowRight:[10,0]}[e.key];
    const i=Number(e.target.dataset.index);
    if(!d||!Number.isInteger(i))return;
    e.preventDefault();const before=snapshot();place(i,data.boxes[i][0]+d[0],data.boxes[i][1]+d[1]);record(before);
  };
  board.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0)return;
    const i=Number(e.target.dataset.index),[x,y]=point(e);
    if(mode==='move'&&!Number.isInteger(i)){
      if(selected>=0){const before=snapshot();place(selected,x,y);selected=-1;record(before)}
      return;
    }
    drag={id:e.pointerId,i,x,y,before:snapshot(),start:data.boxes[i]};
    if(mode!=='move')data.ink.push([[x,y],[x+.1,y]]);
    e.target.setPointerCapture(e.pointerId);
  };
  board.onpointermove=e=>{
    if(drag?.id!==e.pointerId)return;
    const [x,y]=point(e);
    if(mode==='move')place(drag.i,drag.start[0]+x-drag.x,drag.start[1]+y-drag.y);
    else data.ink.at(-1).push([x,y]);
    render();
  };
  board.onpointerup=board.onpointercancel=e=>{
    if(drag?.id!==e.pointerId)return;
    if(mode==='guide'){
      const points=data.ink.at(-1),base=points.reduce((a,p)=>Math.max(a,p[1]),0);
      const dy=25+50*Math.round((base-25)/50)-base;
      if(Math.abs(dy)<19)points.forEach(p=>p[1]+=dy);
    }
    selected=mode==='move'&&drag.before===snapshot()&&selected!==drag.i?drag.i:-1;
    record(drag.before);drag=null;
  };
  const sync=q('#share-board');
  if(!window.BroadcastChannel||location.protocol==='file:')sync.hidden=true;
  sync.onclick=()=>{
    if(channel){channel.close();channel=null}
    else{
      channel=new BroadcastChannel('ma2-onlydraw');
      channel.onmessage=e=>{
        if(e.data==='hello'){send();return}
        if(drag)return;
        data=e.data;prev=[];next=[];selected=-1;render();q('.board-footer span').textContent='Board received';
      };
      channel.postMessage('hello');
    }
    sync.setAttribute('aria-pressed',!!channel);sync.textContent=channel?'Stop sync':'Sync tabs';
    q('.board-footer span').textContent=channel?'Sharing locally':'';
  };
  q('#export').onclick=()=>{
    const copy=svg.cloneNode(true);
    copy.setAttribute('xmlns','http://www.w3.org/2000/svg');
    copy.insertAdjacentHTML('afterbegin','<rect width="480" height="300" fill="#f5f8ff"/>');
    data.boxes.forEach(([x,y],i)=>copy.insertAdjacentHTML('beforeend',`<rect x="${x-54}" y="${y-20}" width="108" height="40" rx="9" fill="#2455d2"/><text x="${x}" y="${y+5}" fill="white" font-family="sans-serif" text-anchor="middle">${names[i]}</text>`));
    const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([copy.outerHTML],{type:'image/svg+xml'}));a.download='onlydraw.svg';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
  };
  choose('move');
  return ()=>channel?.close();
}
