'use strict';
const $=s=>document.getElementById(s),cv=$('movie'),render=stage(cv),idea=$('idea'),place=$('place'),action=$('action');
const glyph={
 film:'M3 4h18v16H3z M8 4v16M16 4v16 M3 9h5M3 15h5M16 9h5M16 15h5',help:'M9 9a3 3 0 1 1 4.5 2.6Q12 12.5 12 14M12 17h.02 M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0',dice:'M3 10l7-7q2-2 4 0l7 7q2 2 0 4l-7 7q-2 2-4 0l-7-7q-2-2 0-4M12 7v.5M7 12v.5M17 12v.5M12 17v.5',room:'M3 4h18v16H3zM3 16l5-5 5 5 3-3 5 5M15 8h.1',sound:'M4 9h4l5-4v14l-5-4H4z M16 9q3 3 0 6M19 6q6 6 0 12',edit:'M4 16L17 3l4 4L8 20l-5 1zM14 6l4 4',spark:'M10 3q1 9 9 9-8 1-9 10Q9 13 1 12q8-1 9-9zM19 2v6M16 5h6',play:'M7 4l13 8L7 20z',pause:'M8 5h2v14H8zM15 5h2v14h-2z',full:'M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5',save:'M5 3h12l4 4v14H3V3h2M7 3v6h9V3M7 21v-7h10v7',copy:'M9 8h12v13H9zM15 5V3H3v12h3',Printer:'M6 8V3h12v5M6 17H3V8h18v9h-3M6 13h12v8H6zM17 11h1','Wi-Fi':'M2 8q10-9 20 0M5 12q7-6 14 0M8 16q4-3 8 0M12 20h.1',Coffee:'M3 9h14v6a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5zM17 10h2a3 3 0 0 1 0 6h-2M7 3v3m5-3v3',Alarm:'M21 13a9 9 0 1 1-18 0 9 9 0 0 1 18 0M12 8v5l3 2 M6 2 2 5m16-3 4 3'};
function icon(k,w=18){return '<svg width="'+w+'" height="'+w+'" viewBox="0 0 24 24" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.9" fill="'+(['play','pause'].includes(k)?'currentColor':'none')+'" aria-hidden="true"><path d="'+glyph[k]+'"/></svg>'}
document.querySelectorAll('[data-icon]').forEach(i=>i.outerHTML=icon(i.dataset.icon,i.dataset.icon==='play'?26:18));
let en=0,m,time=0,cover=true,playing=false,busy=false,key=0,raf,ac,src,score,file,cancel=false;
const tx=(a,b)=>en?b:a,msg=(a,b)=>$('message').textContent=tx(a,b);
function sample(s){
 place.value=action.value='auto';idea.value=s[en+1];sync()
}
function dropdown(el,list,auto=tx('အလိုအလျောက်','Auto')){
 const old=el.value;
 el.replaceChildren(new Option(auto,'auto'),...list.map(([k,v])=>new Option(v,k)));
 el.value=old||'auto'
}
function local(){
 document.documentElement.lang=en?'en':'my';$('lang').textContent=en?'မြန်မာ':'EN';
 document.querySelectorAll('[data-en]').forEach(o=>{o.dataset.mm??=o.textContent;o.textContent=en?o.dataset.en:o.dataset.mm});
 dropdown(place,Object.entries(places).map(([k,v])=>[k,v[en]]));
 dropdown(action,stories.map(s=>[s[0],tx('အသင့်သုံး','Preset')+' · '+s[0]]),tx('ကိုယ်ရေးတဲ့အတိုင်း','From prompt'));
 $('examples').replaceChildren();
 for(let s of ideas.slice(0,4)){
  let b=document.createElement('button');b.dataset.k=s[0];
  b.textContent=s[0];if(glyph[s[0]])b.insertAdjacentHTML('afterbegin',icon(s[0],16));
  b.onclick=()=>sample(s);$('examples').append(b)
 }
 const b=document.createElement('button');b.textContent='••• '+tx('အခြား','More');b.onclick=()=>dialog(true);$('examples').append(b)
}
function dialog(more){
 const c=$('content');c.replaceChildren();$('title').textContent=more?tx('နမူနာများ','Examples'):tx('သုံးနည်း','How it works');
 if(more){
  for(const s of ideas){
   const b=document.createElement('button');b.textContent=s[en+1];b.className='example';
   b.onclick=()=>{$('modal').close();sample(s)};c.append(b)
  }
 }else for(let t of [
  tx('၁။ နေရာ၊ ဇာတ်ကောင်နဲ့ လုပ်ရပ်တွေကို ရှေ့နောက်အစဉ်အတိုင်း ရေးပါ။ ဥပမာ “ရုံးမှာ Printer က ခုန်ပြီး လည်တယ်။ IT သမားက ရယ်တယ်။”','Name a place, actor and actions in order. Try “In the office the printer jumps, then spins. The technician laughs.”'),
  tx('ရွာထဲမှာ ပစ္စည်းသယ်တာမျိုး ရေးကြည့်ပါ။ နေရာပြောင်းရင် အခန်းနှစ်ခုကြားမှာ → ထည့်ပါ။','For a new cast or setting put → between scenes. Try “In a village two men carry boxes → In a bank a woman checks her balance.”'),
  tx('၂။ ဝန်ထမ်း၊ IT သမားနဲ့ အောက်ကအရာတွေထဲက တစ်မျိုးကို တွဲသုံးနိုင်ပါတယ်။','Combine an employee and a technician with one of these subjects.')+' '+props.map(p=>p[en]).join(' · '),
  tx('၃။ လုပ်ရပ် ၁၀ ခုအထိ ရေးနိုင်ပါတယ်။ “ဘယ်ဘက်၊ ညာဘက်၊ နှစ်ခါ၊ သုံးခါ၊ မြန်မြန်၊ ဖြည်းဖြည်း” ထည့်ရေးလို့ရပါတယ်။','Use up to ten actions. Try left, right, twice, three times, quickly or slowly.')+' '+Object.values(moves).map(p=>p[en]).join(' · '),
  tx('၄။ စကားပြောခန်းကို တစ်ယောက်တစ်ကြောင်း “ဝန်ထမ်း: ဘာဖြစ်တာလဲ။” လို့ ရေးပါ။ အောက်က အဆင့်တစ်ခုချင်း နှိပ်ကြည့်ပြီး စာတန်းကိုလည်း ပြင်နိုင်ပါတယ်။','Put each line of dialogue on its own line, e.g. “Employee: What happened?” Click a beat to see it and edit its captions below.'),
  tx('၅။ ဒီဗားရှင်းက စကားလုံးတွေကို ဖတ်ပြီး 3D ရုပ်ပုံတွေ လှုပ်ရှားပေးတာပါ။ စိတ်ကူးသမျှ ပုံဖန်တီးပေးတဲ့ AI မပါပါ။ မူလဇာတ်ကွက် ၁၃ မျိုးကိုလည်း ရွေးသုံးလို့ရပါတယ်။','This local 3D animator recognizes a set of words and motions. It has no generative AI model. The 13 original presets are available by choice.'),
  tx('၆။ ဗီဒီယို သိမ်းမယ်ကို နှိပ်ရင် MP4 သို့မဟုတ် WebM ရပါမယ်။ တေးသံနဲ့ အသံသက်ရောက်မှုတွေ ပါပါတယ်။ လူပြောသံ မပါပါ။','Download saves MP4 or WebM with optional music and sound effects. Dialogue uses captions without recorded speech.')]){
   let p=document.createElement('p');p.textContent=t;c.append(p)
  }
 $('modal').showModal()
}
$('help').onclick=()=>dialog(false);$('shut').onclick=()=>$('modal').close();
$('random').onclick=()=>{
 const rest=ideas.filter(s=>s[en+1]!==idea.value);sample(rest[Math.floor(Math.random()*rest.length)])
};
$('lang').onclick=()=>{
 const prev=ideas.find(s=>s[en+1]===idea.value);en=1-en;local();
 if(prev&&!m.edited&&place.value==='auto'&&action.value==='auto')sample(prev);
 else{meta();fields();paint()}
};
function beatPreview(a){
 const phase=a.verb==='carry'?.62:a.verb==='jump'?.04+.425/a.repeat:a.verb==='arrive'?.78:a.verb==='print'?.75:.48;
 return a.start+(a.end-a.start)*phase
}
function paint(){
 const t=cover?(m.plan?.length?beatPreview(m.plan[0]):5.25):time;
 render(m,t,$('subs').checked,cover);
 $('seek').value=time;$('clock').textContent='0:'+String(Math.floor(time)).padStart(2,'0')+' / 0:16';$('play').hidden=!m.known||!cover||busy;
 if(m.plan?.length){
  const i=beatAt(m.plan,t),strip=$('timeline');
  if(strip.dataset.at!==String(i)){
   strip.dataset.at=i;
   [...strip.children].forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)));
   $('which').textContent=tx('အဆင့် ','Beat ')+(i+1)+' / '+m.plan.length+' · '+places[m.plan[i].world][en]
  }
 }
}
function stop(){key++;playing=false;cancelAnimationFrame(raf);if(src){try{src.stop()}catch{}src.disconnect();src=null}$('go').innerHTML=icon('play')}
function clear(){if(file)URL.revokeObjectURL(file);file=null;$('again').hidden=true}
function available(){
 for(const k of ['make','download','seek','go','play'])$(k).disabled=busy||!m.known||!m.raw.trim()
}
function meta(){
 $('count').textContent=idea.value.length+' / '+idea.maxLength;$('which').textContent=m.plan?places[m.world][en]:m.key+' · '+places[m.world][en];
 document.querySelectorAll('[data-k]').forEach(x=>x.classList.toggle('on',ideas.some(s=>s[0]===x.dataset.k&&s[en+1]===idea.value)&&!!m.plan));
 available();
 if(!m.raw.trim())msg('ဇာတ်လမ်းတစ်ကြောင်း အရင်ရေးပါ။','Write an idea first.');
 else if(!m.known)msg('ဇာတ်ကောင်နဲ့ လုပ်ရပ် ထည့်ရေးပါ။ ဥပမာ “Printer က ခုန်ပြီး လည်တယ်။” သုံးနည်းမှာ နမူနာတွေ ကြည့်နိုင်ပါတယ်။','Add a supported subject and action, e.g. “The printer jumps and spins.” See How it works.');
 else if(!m.plan)msg('အသင့်သုံး ဇာတ်ကွက်ပါ။ ကိုယ်တိုင် ညွှန်ကြားဖို့ “ကိုယ်ရေးတဲ့အတိုင်း” ကို ရွေးပါ။','Using a fixed routine. Select From prompt to direct the movements.');
 else if(m.skipped.length)msg('မထည့်နိုင်တဲ့ အပိုင်းရှိပါတယ်။ ပြထားတဲ့ လုပ်ရပ်တွေပဲ ပါမယ်။ ','Only the listed beats will play. Skipped part of the prompt. ');
 else msg('အဆင့်တစ်ခုချင်းစီကို နှိပ်ကြည့်နိုင်ပါတယ်။','Click a beat to preview it.')
}
function fields(){
 const strip=$('timeline');strip.replaceChildren();strip.dataset.at='';strip.hidden=!m.plan?.length;
 const edits=$('captions');edits.replaceChildren();$('edits').hidden=!m.known;
 const missed=$('missed');missed.hidden=!m.skipped?.length;missed.textContent=m.skipped?.join(' · ')||'';
 m.text.forEach((line,i)=>{
  const a=m.plan?.[i],name=a?beatName(m,a,en):tx(['အဖွင့်','တုံ့ပြန်ချက်','ဟာသအဆုံးသတ်'][i],['Setup','Reply','Punchline'][i]);
  const mid=a?beatPreview(a):[2.16,5.55,14.19][i];
  function inspect(){stop();time=mid;cover=false;paint()}
  if(a){
   let b=document.createElement('button');b.textContent=(i+1)+'  '+(m.scenes?.length>1?places[a.world][en]+' · ':'')+name;b.title=a.start.toFixed(1)+'s · '+places[a.world][en];
   b.onclick=inspect;strip.append(b)
  }
  const label=document.createElement('label'),v=document.createElement('textarea');
  label.textContent=(i+1)+' · '+name;v.maxLength=120;v.value=line;
  v.oninput=()=>{clear();m.text[i]=v.value;m.edited=true;$('subs').checked=true;inspect()};
  label.append(v);edits.append(label)
 })
}
function sync(keep=false){
 stop();time=0;cover=true;const old=m;m=analyse(idea.value,place.value,action.value);
 if(keep&&old?.edited&&old.text.length===m.text.length){m.text=old.text.slice();m.edited=true}
 clear();meta();fields();paint()
}
idea.oninput=()=>{action.value='auto';sync()};place.onchange=()=>sync(true);
action.onchange=()=>{
 const selected=stories.find(s=>s[0]===action.value);
 if(selected&&!idea.value.trim())idea.value=selected[en?7:3];
 sync()
};
function compose(){
 const rate=ac.sampleRate,b=ac.createBuffer(2,rate*16,rate),tau=2*Math.PI,k=m.id;
 for(let j=0;j<2;j++){
  let out=b.getChannelData(j),song=score.getChannelData(Math.min(j,score.numberOfChannels-1));for(let i=0;i<Math.min(out.length,song.length);i++)out[i]=song[i]*.81;
  function beep(z,f,d,g,f2=f,buzz=0){
   let p=0;for(let i=0;i<d*rate;i++){let u=i/rate/d;p+=tau*(f+(f2-f)*u)/rate;
    out[Math.round(z*rate)+i]+=g*Math.min(1,u*23)*(1-u)**1.67*(Math.sin(p)+buzz*(Math.sin(3*p)*.33+Math.sin(p*2)*.48))}
  }
  function noise(z,d,g){let f=0;for(let i=0;i<rate*d;i++){let u=i/rate/d;f=.841*f+.159*(Math.random()-.5);out[Math.round(z*rate)+i]+=f*g*Math.sin(u*3.14159)}}
  if(m.plan){
   for(const a of m.plan){
    const len=a.end-a.start,d=len/a.repeat;
    for(let r=0;r<a.repeat;r++){
     const z=a.start+len*.04+d*.85*r;
     switch(a.verb){
      case 'jump':beep(z+.12*d,234,.27,.12,844);noise(z+.73*d,.16,.36);break;
      case 'burst':case 'fall':noise(z+len*(a.verb==='fall'?.65:.36),.36,.58);beep(z+.38*d,196,.31,.17,49);break;
      case 'carry':case 'run':case 'walk':case 'arrive':case 'retreat':
       for(let i=0;i<d*.74;i+=a.verb==='run'?.21:.39)noise(z+i,.105,.36);break;
      case 'jam':beep(z,443,.38,.135,114,1);break;
      case 'print':case 'fix':beep(z+.1*d,570,.16,.12,1030);noise(z+.24*d,Math.min(.6,d*.44),.41);break;
      case 'shrink':case 'vanish':beep(z,838,.44,.108,121);break;
      case 'talk':case 'wait':case 'sleep':break;
      case 'shake':case 'spin':noise(z,d*.66,.23);break;
      default:beep(z+.08*d,244,.32,.096,725);
     }
    }
   }
  }else{
  if(k===3)for(let z=.1;z<11;z+=1.04){beep(z,1047,.146,.092);beep(z+.159,1212,.167,.087)}
  else if([0,1,4,5,11].includes(k))beep(.186,335,.38,.14,186,1);else beep(.33,290,.18,.113,650);
  beep(1.831,501,.126,.097,1021);
  for(let i=0;i<4;i++){let z=3.59+i*.354;noise(z,.087,.4);beep(z,168,.118,.15,74,.5)}
  beep(4.94,788,.157,.141);beep(5.041,1119,.191,.103);
  if(k===0||k===11)for(let t of [7.036,8.33,9.5,10.42,11.08,11.65]){
    let ok=t===8.33||t===10.42||t===11.65;beep(t,ok?807:390,.255,.118,ok?1310:189,ok?0:.82);noise(t-.24,.247,.263);if(ok&&!k)noise(t+.125,.427,.322)}
  if(k===9){noise(7.441,1.72,.52);noise(11.92,3.62,.48)}
  if(k===1)for(let t of [6.1,8.33,10.2])beep(t,510,.22,.114,1077);
  if(k===6)noise(11.2,.69,.26);
  if([2,10,12,8,7,1].includes(k))beep(11.159,177,.683,.188,1264,.65);
  beep(11.877,1122,.43,.14,1005);beep(13.86,585,.14,.097,835);
  if(k===11)beep(14.465,347,.38,.18,119,1);
  if(!k){noise(14.457,.459,.239);beep(14.983,364,.12,.076,248)}
  }
  for(let i=0;i<out.length;i++)out[i]=.94*Math.tanh(3.15*out[i])*Math.min(1,(out.length-i)/(.1*rate))
 }return b
}
async function sound(){if(!$('audio').checked)return null;ac??=new AudioContext();await ac.resume();
 if(!score){let a=await fetch("score.mp3").then(r=>r.arrayBuffer());score=await ac.decodeAudioData(a)}return compose()}
function playAudio(buf,dest){if(!buf)return;src=ac.createBufferSource();src.buffer=buf;src.connect(ac.destination);if(dest)src.connect(dest);src.start(0,time)}
async function play(reset=false){
 if(busy)return;stop();if(!m.known||!idea.value.trim()){meta();idea.focus();return}let id=key;
 if(reset||time>15.96)time=0;let buf;
 try{buf=await sound()}catch{msg('အသံဖွင့်မရပါ။','Audio unavailable.')}
 if(id!==key)return;playing=true;cover=false;$('go').innerHTML=icon('pause');playAudio(buf);let start=performance.now()-1000*time;
 function tick(){if(!playing||id!==key)return;time=Math.min(16,(performance.now()-start)/1000);paint();if(time>=16){stop();time=0;cover=true;paint()}else raf=requestAnimationFrame(tick)}
 tick()
}
$('go').onclick=$('play').onclick=cv.onclick=()=>{if(!busy)playing?stop():play()};
$('make').onclick=()=>{if(innerWidth<=710)$('preview').scrollIntoView({behavior:'smooth',block:'center'});play(true)};
$('seek').oninput=()=>{stop();cover=false;time=+$('seek').value;paint()};$('subs').onchange=()=>{clear();paint()};$('audio').onchange=()=>{clear();if(playing)play()};
$('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():$('screen').requestFullscreen?.();
$('copy').onclick=async()=>{
 if(!m.raw.trim())return meta();
 const txt='Create one original 16-second vertical 9:16 low-poly 3D comedy animation about '+m.raw+'\n'+(m.known?'Set it in a '+(m.night?'nighttime ':'')+places[m.world][1]+(m.rain?', raining':'')+'. ':'Infer the location, props and actions from the story. ')+
 'Use expressive blocky characters with consistent faces, comic timing, soft shadows, warm lighting and smooth body animation. '+(m.plan?.length?'Follow these beats in order. '+m.plan.map(a=>a.start.toFixed(1)+'s '+places[a.world][1]+' '+beatName(m,a,1)).join(', ')+'. ':m.plan?'Follow the given story. ':'0–5s show the problem with a close-up reaction. 5–11s show an unexpected fix and a double take. 11–16s reveal the punchline visually and hold the reaction. ')+(m.text.some(Boolean)?'Use these dialogue beats — '+m.text.filter(Boolean).join(' / ')+'. ':'')+($('subs').checked?'Use legible subtitles in the story language. ':'No text overlays. ')+($('audio').checked?'Original playful music and synchronized effects.':'Silent clip.')+' No watermark.';
 try{await navigator.clipboard.writeText(txt);msg('AI Prompt ကို ကူးပြီးပါပြီ။','AI prompt copied.')}
 catch{$('title').textContent='AI video prompt';let a=document.createElement('textarea');a.style.height='320px';a.value=txt;$('content').replaceChildren(a);$('modal').showModal();a.select()}
};
function lock(v){busy=v;for(let b of document.querySelectorAll('button,textarea,input,select'))b.disabled=v&&b.id!=='cancel';$('saving').hidden=!v;$('download').hidden=v;available()}
$('cancel').onclick=()=>cancel=true;
$('download').onclick=async()=>{
 if(busy)return;
 if(!m.known||!idea.value.trim())return meta();
 if($('subs').checked&&m.text.some(x=>x.length>120)){msg('စာတန်းတစ်ကွက်ကို စာလုံးရေ ၁၂၀ အထိ လျှော့ပေးပါ။','Limit each caption to 120 characters.');$('edits').open=true;return}
 stop();clear();cancel=false;lock(true);$('progress').value=0;
 let stream,rec,buf,dest;
 try{
 let types=['video/mp4;codecs=avc1.42E01F,mp4a.40.2','video/mp4;codecs=avc1.4D401F,mp4a.40.2','video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus','video/webm','video/mp4'];
 if(!$('audio').checked)types=types.map(t=>t.replace(/,.*$/,''));
 const mime=types.find(t=>MediaRecorder.isTypeSupported(t));if(!mime||!cv.captureStream)throw Error('record');
 buf=await sound();if(cancel)return;
 cv.width=720;cv.height=1280;time=0;cover=false;paint();stream=cv.captureStream(30);
 if(buf){dest=ac.createMediaStreamDestination();stream.addTrack(dest.stream.getAudioTracks()[0])}
 let parts=[];rec=new MediaRecorder(stream,{mimeType:mime,videoBitsPerSecond:5200000,audioBitsPerSecond:144000});
 let end=new Promise((r,j)=>{rec.onstop=r;rec.onerror=()=>{cancel=true;j(Error('encoder'))}});
 rec.ondataavailable=e=>{if(e.data.size>0)parts.push(e.data)};
 rec.start();playAudio(buf,dest);let begin=performance.now();
 await new Promise(r=>{function tick(){if(cancel||document.hidden||rec.state==='inactive'){cancel=true;r();return}
 time=Math.min(16,(performance.now()-begin)/1000);paint();$('progress').value=time;if(time>=16)r();else requestAnimationFrame(tick)}tick()});
 if(rec.state!=='inactive')rec.stop();await end;if(cancel)return;
 let ext=mime.includes('mp4')?'mp4':'webm',blob=new Blob(parts,{type:'video/'+ext});if(blob.size<9000)throw Error('empty');
 file=URL.createObjectURL(blob);let a=$('again');a.href=file;a.download='GagStudio-'+m.key+'-'+m.world+'.'+ext;a.textContent=tx('ထပ်ဒေါင်းလုဒ်လုပ်မယ်','Download again')+' (.'+ext+')';a.hidden=false;a.click()
 }catch{msg('ဖိုင်မသိမ်းနိုင်သေးပါ။ Desktop Chrome သို့မဟုတ် Edge မှာ စမ်းကြည့်ပါ။','Recording failed. Try desktop Chrome or Edge.')}
 finally{if(rec?.state==='recording')rec.stop();stream?.getTracks().forEach(t=>t.stop());stop();lock(false);cv.width=540;cv.height=960;time=0;cover=true;paint()}
};
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(playing)stop();if(busy){cancel=true;msg('ဖိုင်သိမ်းနေစဉ် ဒီစာမျက်နှာကို ဖွင့်ထားပါ။','Recording stopped. Keep this tab visible.')}}});
local();sample(ideas[0]);document.fonts.ready.then(()=>{if(!playing&&!busy)paint()});
