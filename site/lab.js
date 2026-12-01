function encoder() {
  const init=(input='AAAAB')=>({input,i:0,symbol:'',count:0,out:null,sent:[],ready:true,ticks:0,done:false});
  function tick(s) {
    if(s.done) return; s.ticks++;
    if(s.out) {
      if(!s.ready) return;
      s.sent.push(s.out); s.out=null;
    }
    if(s.i===s.input.length) {
      if(s.count) {s.out=[s.symbol,s.count];s.count=0;}
      else s.done=true;
      return;
    }
    const next=s.input[s.i];
    if(s.count && (next!==s.symbol || s.count===255)) {
      s.out=[s.symbol,s.count]; s.count=0;
    } else {s.symbol=next; s.count++; s.i++;}
  }
  return {init,tick};
}
const m=encoder();
const repeat=(n,fn)=>{for(let i=0;i<n;i++) fn(i);};
const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const hex=n=>n.toString(16).toUpperCase().padStart(2,'0');
const bin=(n,w)=>n.toString(2).padStart(w,'0');

function runScenario(which){let s=m.init(),pass=false,actual='';const ticks=n=>repeat(n,()=>m.tick(s));
    s=m.init(which===1?'A'.repeat(256):'AAAAB');
    let held=true;
    if(which===2) {s.ready=false;ticks(5);const old=JSON.stringify(s.out);ticks(7);held=JSON.stringify(s.out)===old&&!!s.out&&s.sent.length===0;s.ready=true;}
    ticks(270);pass=held&&s.done&&equal(s.sent,which===1?[['A',255],['A',1]]:[['A',4],['B',1]]);
    actual=s.sent.map(([v,n])=>v+' × '+n).join(' / ')+(which===2?' · 7 stalled ticks':'');
return {s,pass,actual};}
const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const btn=(label,action,kind='',disabled=false)=>'<button data-act="'+esc(action)+'" class="'+kind+'" '+(disabled?'disabled':'')+'>'+esc(label)+'</button>';
const num=(label,key,value,min,max)=>'<label class="field">'+label+'<input type="number" data-field="'+key+'" min="'+min+'" max="'+max+'" step="1" value="'+value+'"></label>';
const select=(label,key,values,current)=>'<label class="field">'+label+'<select data-field="'+key+'">'+values.map(([v,l])=>'<option value="'+v+'" '+(String(v)===String(current)?'selected':'')+'>'+esc(l)+'</option>').join('')+'</select></label>';
const group=(...parts)=>'<div class="group">'+parts.join('')+'</div>';
const hint=t=>'<p class="hint">'+esc(t)+'</p>';
const tags=a=>'<div class="tags">'+a.map(t=>'<span class="tag">'+esc(t)+'</span>').join('')+'</div>';
const svg=(w,h,label,body,cls='svgplot')=>'<svg class="'+cls+'" role="img" aria-label="'+esc(label)+'" viewBox="0 0 '+w+' '+h+'">'+body+'</svg>';
const line=(x,y,a,b,col='var(--accent)',sw=2,extra='')=>'<line x1="'+x+'" y1="'+y+'" x2="'+a+'" y2="'+b+'" stroke="'+col+'" stroke-width="'+sw+'" '+extra+'/>';
const dot=(x,y,r,col)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+col+'"/>';
const label=(x,y,t,size=12,col='var(--dark)')=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" font-family="Consolas,monospace" font-size="'+size+'" fill="'+col+'">'+esc(t)+'</text>';
const pathline=(pts,color,width=3)=>'<polyline fill="none" stroke="'+color+'" stroke-width="'+width+'" stroke-linejoin="round" points="'+pts.join(' ')+'"/>';
const kicker=t=>`<span class="eyebrow">${esc(t)}</span>`;
const metric=(k,v)=>`<div class="metric"><small>${esc(k)}</small><output>${esc(v)}</output></div>`;
const btns=(...a)=>`<div class="buttons">${a.join('')}</div>`;
const note=t=>`<p class="note">${esc(t)}</p>`;
const fmt=(n)=>String(n).padStart(2,'0');
const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const info=(tag,title,description)=>`<div class="copy">${kicker(tag)}<h1>${title}</h1>${note(description)}</div>`;
const gridLines=(w,h,nx,ny,color)=>seq(nx+1,i=>line(w*i/nx,0,w*i/nx,h,color,1))+seq(ny+1,i=>line(0,h*i/ny,w,h*i/ny,color,1));
function rlePage(s){
 const lo=Math.max(0,s.i-4),tape=[...s.input.slice(lo,lo+18)].map((c,i)=>`<b class="tile l${c} ${lo+i<s.i?'used':''}">${c}</b>`).join('');
 const sent=s.sent.slice(-10).map(([v,n])=>`<strong class="run">${v}<small>×</small>${n}</strong>`).join('');
 return `<div class="press"><div class="press-head">${info('Stream compression','Run-length<br>press.','Stamp bytes onto the tape. Repeated letters become a single symbol and count.')}<div class="stamp-box">${kicker('Letter stamps')}<div class="stamps">${['A','B','C','D'].map(k=>btn(k,'paint:'+k,'l'+k)).join('')}</div>${btn('Clear tape','empty')}</div></div><section class="tape-block">${kicker('Input tape · '+s.i+' / '+s.input.length+' consumed')}<div class="perfs"><div class="tiles">${lo?'…':''}${tape||'<em>Stamp a letter above</em>'}${lo+18<s.input.length?'…':''}</div></div></section><div class="press-rollers">${metric('Current run',s.count?s.symbol+' × '+s.count:'—')}${metric('Holding for receiver',s.out?s.out.join(' × '):'—')}${btns(btn('Next tick','step','primary',s.done),btn('Drain','finish','',s.done||!s.ready),btn(s.ready?'Pause receiver':'Resume receiver','ready'))}</div><section class="output-tape">${kicker('Output tape · '+(s.done?'complete':s.ready?'receiver ready':'receiver paused'))}<div>${sent||'<em>Waiting for the first accepted pair</em>'}</div></section></div>`;
}
const $=id=>document.getElementById(id);
const cases=[["Flush final B","AAAAB gives A×4 and B×1"],["Split a full run","256 As give A×255 and A×1"],["Pause the receiver","Hold the pair until accepted"]];
let u={s:m.init(),chosen:-1,result:'',pulses:0,word:0};


function clearResult(){u.chosen=-1;u.result='';}
function draw(){
  $('lab').innerHTML=rlePage(u.s,m,u);
  $('result').textContent=u.result;
  $('cases').innerHTML=cases.map(([name,goal],i)=>'<button class="case" data-case="'+i+'"><b>'+esc(name)+'</b><span>'+esc(goal)+'</span></button>').join('');
}
$('reset').onclick=()=>{u.s=m.init();u.pulses=0;u.word=0;clearResult();draw();};
$('cases').onclick=e=>{const b=e.target.closest('[data-case]');if(!b)return;
  const id=+b.dataset.case, r=runScenario(id);u.s=r.s;u.pulses=0;u.word=u.s.prev??0;u.chosen=id;
  u.result=(r.pass?'Passed':'Failed')+' · '+r.actual;draw();$('testpop').hidePopover();$('testmenu').focus();};
$('all').onclick=()=>{$('dlgTitle').textContent='All 10 demos';$('dlgBody').innerHTML="<nav class=\"catalog\"><a href=\"https://thinh-2149.github.io/matrix-keypad-scanner/\"><img loading=\"lazy\" src=\"https://thinh-2149.github.io/matrix-keypad-scanner/preview.jpg\" alt=\"\"><span>Matrix Keypad Scanner</span></a><a href=\"https://thinh-2149.github.io/quadrature-decoder/\"><img loading=\"lazy\" src=\"https://thinh-2149.github.io/quadrature-decoder/preview.jpg\" alt=\"\"><span>Quadrature Dial Decoder</span></a><a href=\"https://thinh-2149.github.io/four-lane-sorter/\"><img loading=\"lazy\" src=\"https://thinh-2149.github.io/four-lane-sorter/preview.jpg\" alt=\"\"><span>Four-Lane Sorting Network</span></a><a href=\"https://thinh-2149.github.io/integer-square-root/\"><img loading=\"lazy\" src=\"https://thinh-2149.github.io/integer-square-root/preview.jpg\" alt=\"\"><span>Integer Square Root</span></a><a href=\"https://thinh-2149.github.io/run-length-encoder/\"><img loading=\"lazy\" src=\"https://thinh-2149.github.io/run-length-encoder/preview.jpg\" alt=\"\"><span>Run-Length Stream Encoder</span></a><a href=\"https://thinh-2149.github.io/dds-wave-generator/\"><img loading=\"lazy\" src=\"https://thinh-2149.github.io/dds-wave-generator/preview.jpg\" alt=\"\"><span>Digital Waveform Synthesizer</span></a><a href=\"https://thinh-2149.github.io/sram-self-test/\"><img loading=\"lazy\" src=\"https://thinh-2149.github.io/sram-self-test/preview.jpg\" alt=\"\"><span>SRAM Self-Test Controller</span></a><a href=\"https://thinh-2149.github.io/interrupt-controller/\"><img loading=\"lazy\" src=\"https://thinh-2149.github.io/interrupt-controller/preview.jpg\" alt=\"\"><span>Priority Interrupt Controller</span></a><a href=\"https://thinh-2149.github.io/byte-copy-dma/\"><img loading=\"lazy\" src=\"https://thinh-2149.github.io/byte-copy-dma/preview.jpg\" alt=\"\"><span>Byte-Copy DMA Engine</span></a><a href=\"https://thinh-2149.github.io/triggered-logic-analyzer/\"><img loading=\"lazy\" src=\"https://thinh-2149.github.io/triggered-logic-analyzer/preview.jpg\" alt=\"\"><span>Triggered Logic Analyzer</span></a></nav>";$('dialog').showModal();};
$('close').onclick=()=>$('dialog').close();
$('prev').onclick=()=>location.assign('https://thinh-2149.github.io/integer-square-root/');
$('next').onclick=()=>location.assign('https://thinh-2149.github.io/dds-wave-generator/');
function act(action){const s=u.s,[what,arg]=action.split(':');clearResult();
if(what==='paint')u.s=m.init(s.input+arg);else if(what==='empty')u.s=m.init('');
      else if(what==='ready')s.ready=!s.ready;
      else if(what==='finish'){while(!s.done&&s.ready)m.tick(s);}else m.tick(s);
  draw();
}
function change(key,value){const s=u.s;clearResult();

  draw();
}
$('lab').onclick=e=>{const b=e.target.closest('[data-act]');if(!b)return;const a=b.dataset.act;act(a);if(e.detail===0)$('lab').querySelector('[data-act="'+CSS.escape(a)+'"]')?.focus({preventScroll:true});};

$('lab').onchange=e=>{
  const t=e.target;if(!t.dataset.field)return;
  const v=t.tagName==='INPUT'?Math.max(+t.min,Math.min(+t.max,Math.trunc(Number(t.value)||0))):Number(t.value);
  change(t.dataset.field,v);
};


draw();
const samplePanel=document.querySelector('.record');
let recording;
function showSamples(){
    if(!recording)return;
    const first=document.querySelector('#first-cycle');
    const offset=Math.min(recording.rows.length-1,Math.max(0,Math.floor(Number(first.value)||1)-1));
    first.value=offset+1;
    const rows=recording.rows.slice(offset,offset+16);
    document.querySelector('#recorded').innerHTML='<table><thead><tr>'+recording.signals.map(s=>'<th>'+esc(s)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map(x=>'<td>'+esc(x)+'</td>').join('')+'</tr>').join('')+'</tbody></table>';
    document.querySelector('#trace-status').textContent=`Icarus Verilog · cycles ${offset+1}–${offset+rows.length} of ${recording.rows.length}. Port values are hexadecimal.`;
}
samplePanel.addEventListener('toggle',async()=>{
    if(!samplePanel.open || recording)return;
    try{
        const revision=document.querySelector('meta[name="revision"]').content;
        const response=await fetch('samples.json?v='+encodeURIComponent(revision));
        if(!response.ok)throw Error('HTTP '+response.status);
        const data=await response.json();
        if(data.revision!==revision || !data.rows.length)throw Error('Trace revision unavailable');
        recording=data;
        document.querySelector('#first-cycle').max=recording.rows.length;
        showSamples();
    }catch(error){document.querySelector('#trace-status').textContent='Trace unavailable. Close and reopen to retry.';}
});
document.querySelector('#first-cycle').addEventListener('change',showSamples);
