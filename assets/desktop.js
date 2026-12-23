// The monitor and the desktop share a hand-plotted, low-resolution landscape.
function landscape(canvas, night, large) {
  const ctx=canvas.getContext('2d');
  const w=canvas.width, h=canvas.height;
  let seed=713;
  const rand=()=> (seed=seed*16807%2147483647)/2147483647;
  const colors=night?['#181631','#403369','#dd7588','#ffc27b','#724470','#413364','#2c284e','#171832','#0d1023']:
    ['#ee4421','#ff752e','#ffb65b','#ffe6a0','#e26939','#b44237','#68283b','#312039','#171628'];
  const rect=(x,y,a,b,c)=>{ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),Math.ceil(a),Math.ceil(b))};
  const sky=ctx.createLinearGradient(0,0,0,h*.66);
  colors.slice(0,4).forEach((c,i)=>sky.addColorStop(i/3,c));
  rect(0,0,w,h,sky);
  for(let i=0;i<w*.26;i++){
    const x=rand()*w,y=rand()*h*.38;
    rect(x,y,1,1,'#fffad9b0');
    if(i%7===0){rect(x-1,y,3,1,'#fff8d9');rect(x,y-1,1,3,'#fff8d9')}
  }
  const cx=w*(large?.68:.51), cy=h*(large?.33:.371), radius=Math.min(w,h)*(large?.137:.214);
  for(let y=-Math.floor(radius);y<=radius;y++){
    let span=Math.sqrt(radius*radius-y*y);
    rect(cx-span,cy+y,2*span,1,night?'#fff2de':'#fff2a7');
  }
  for(let i=0;i<15;i++){
    let x=rand()*w,y=rand()*h*.37+h*.12;
    if(Math.abs(x-cx)<radius*1.6)continue;
    for(let j=0;j<6;j++)rect(x+rand()*28,y+rand()*4,rand()*32+5,1+rand()*1.4,'#fff1ba6b');
  }
  const horizon=Math.round(.68*h);
  rect(0,horizon,w,h-horizon,colors[4]);
  for(let i=0;i<w*2;i++){
    const x=rand()*w;
    rect(x,horizon+rand()*h*.32,1+rand()*13,1,Math.abs(cx-x)<rand()*w*.12?colors[3]:colors[5]);
  }
  for(let j=0;j<5;j++){
    let drift=0;
    for(let x=0;x<w;x++){
      const t=x/w;
      drift=.93*drift+(rand()-.5)*3;
      const d=Math.abs(t-(large?.65:.5));
      const curve=Math.sin(t*19+j*2)*.043+Math.cos(t*42+j)*.017;
      const y=Math.round(h*(.647+j*.086-d*(.48+j*.051)+curve)+drift);
      const low=horizon+j*j*h*.021;
      const color=colors[j+4];
      if(y<low)rect(x,y,1,low-y,color);
      if(j>1&&y<low&&rand()<.24){
        const size=(rand()*.08+.03)*h*j/4;
        for(let a=0;a<size;a++){
          const breadth=Math.floor(a*.21*(.6+rand()*.55));
          rect(x-breadth,y-size+a,2*breadth+1,2,color);
        }
      }
    }
  }
}
document.addEventListener('DOMContentLoaded',()=>{
  const os=$('#desktop'), mini=$('#mini'), wall=$('#wall');
  let night=false, audio, sound=false;
  const read=k=>{try{return localStorage.getItem('ma2-'+k)}catch{return null}};
  function store(k,v){try{localStorage.setItem('ma2-'+k,v)}catch{}}
  function tick(open=false) {
    if(!sound||!window.AudioContext)return;
    audio??=new AudioContext();
    const tone=audio.createOscillator(), gain=audio.createGain(), now=audio.currentTime;
    tone.type='triangle';
    tone.frequency.setValueAtTime(open?370:210,now);
    tone.frequency.exponentialRampToValueAtTime(open?740:64,now+.042);
    gain.gain.setValueAtTime(.065,now);
    gain.gain.exponentialRampToValueAtTime(.0001,now+(open?.21:.075));
    tone.connect(gain).connect(audio.destination);tone.start();tone.stop(now+.23);
  }
  $('#audio').onclick=()=>{sound=!sound;$('#audio').setAttribute('aria-pressed',sound);tick(true)};
  document.addEventListener('click',e=>{if(e.target.closest('a,button')&&!e.target.closest('#audio'))tick()});
  function wallpaper(){
    wall.height=390;wall.width=Math.round(390*innerWidth/innerHeight);
    landscape(wall,night,true);
  }
  function light(value){
    night=value;document.documentElement.classList.toggle('night',night);
    $('#theme').setAttribute('aria-pressed',night);$('#power').setAttribute('aria-pressed',night);
    $('.os-weather').textContent=night?'Switch to day':'Switch to night';
    $('meta[name="theme-color"]').content=night?'#191919':'#f8f7f2';
    landscape(mini,night,false);
    if(os.open)wallpaper();
    const icon=document.createElement('canvas');icon.width=32;icon.height=32;
    const ctx=icon.getContext('2d');ctx.fillStyle=night?'#fff3dc':'#ff5921';ctx.fillRect(0,0,32,32);
    ctx.fillStyle='#21172a';ctx.fillRect(8,8,4,night?2:7);ctx.fillRect(20,8,4,night?2:7);
    ctx.fillRect(8,19,4,3);ctx.fillRect(20,19,4,3);ctx.fillRect(12,22,8,3);
    $('link[rel=icon]').href=icon.toDataURL();$('link[rel=icon]').type='image/png';
  }
  light(read('night')==='yes');
  for(const el of $$('#power,#theme,.os-weather')) el.onclick=()=>{light(!night);store('night',night?'yes':'no')};
  function openDesktop(){
    if(document.querySelector('dialog[open]'))return;
    changeMenu(false);wallpaper();os.showModal();tick(true);
    $('.os-title p').textContent=read('visit')?'Welcome back. Choose a project.':'Choose a project to try it.';
    store('visit','yes');
    if(!prefersStill.matches){
      const r=$('.screen').getBoundingClientRect();
      os.animate([{clipPath:'inset('+[r.top,innerWidth-r.right,innerHeight-r.bottom,r.left].map(n=>Math.max(n,0)+'px').join(' ')+' round 24px)'},{clipPath:'inset(0px round 0px)'}],{duration:510,easing:'cubic-bezier(.22,1,.36,1)'});
    }
  }
  function osTime(){$('time',os).textContent='Delhi  '+clock.format(new Date())}
  osTime(); setInterval(osTime,10000);
  window.addEventListener('resize',()=>{if(os.open)wallpaper()});
  $('#launch').onclick=$('.computer').onclick=openDesktop;
  $('#leave').onclick=()=>os.close();
  for(const id of [...projectIds,'terminal','resume']) {
    const el=document.createElement(id==='resume'?'a':'button');
    const label=projects[id]?.name||(id==='resume'?'Résumé':'Terminal');
    const icon=document.createElement('span');
    icon.setAttribute('aria-hidden',true);
    if(projects[id]){
      icon.style.backgroundImage='url(assets/'+id+'.webp)';
      el.onclick=()=>navigateProject(id);
    } else if(id==='terminal'){
      icon.textContent='>_';el.onclick=openTerminal;
    } else {
      icon.textContent='PDF';el.className='pdf';el.href=$('.actions .outline').href;el.target='_blank';el.rel='noopener';
    }
    el.append(icon,label);$('.apps').append(el);
  }
  const rows=['1234567890','QWERTYUIOP','ASDFGHJKL','ZXCVBNM'];
  document.addEventListener('keydown',e=>{
    if(e.ctrlKey&&e.shiftKey&&e.code==='Space'){e.preventDefault();openDesktop();return}
    if(e.repeat||e.altKey||e.ctrlKey||e.metaKey||$('dialog[open]'))return;
    let row=rows.findIndex(chars=>chars.includes(e.key.toUpperCase()));
    if(row<0)return;
    const key=$('#keypress');
    key.style.left=(14-row*1.8+rows[row].indexOf(e.key.toUpperCase())*4.2)+'%';
    key.style.top=(71+row*4.6+parseFloat(key.style.left)*.11)+'%';
    if(!prefersStill.matches)key.animate([{opacity:1},{opacity:0}],{duration:280});
    tick();
  });
  for(const card of $$('.project')){
    const show=()=>{const art=$('img',card);if(art.naturalWidth)mini.getContext('2d').drawImage(art,0,0,mini.width,mini.height)};
    card.addEventListener('pointerenter',show);card.addEventListener('focus',show);
    for(const type of ['pointerleave','blur'])card.addEventListener(type,()=>landscape(mini,night,false));
  }
});
