'use strict';

// The prompt editor compiles text to timed instructions. No animation frames
// are stored in the instructions. All poses are functions of timeline time.
const ideas = [
 ['Village','ရွာထဲမှာ လူငယ်တွေ ပုံးတွေနဲ့ ပရိဘောဂတွေ သယ်ရင်း “တစ်ရွာမပြောင်း သူကောင်းမဖြစ်” လို့ အော်တယ်။ ကောင်မလေးက မျက်စောင်းထိုးကြည့်တယ် “ရွာမှာတော့ ရုပ်အဆိုးဆုံး…”။ လူငယ်က ပြုံးတယ် “ဒီရွာမှာတော့ ငါအချောဆုံး။”',
  'In a rural village young men carry boxes and furniture while chanting “New village, new luck!” A young woman gives them a deadpan side-eye “Back home, you came last…” A young man smiles “Here I am the best looking!”'],
 ['Printer','ရုံးမှာ Printer က နှစ်ခါခုန်ပြီး လည်တယ်။ IT သမားက လန့်တယ်။ Printer က စာရွက်ထုတ်တယ်။',
  'In the office the printer jumps twice, spins, the IT guy gasps, then the printer prints.'],
 ['Coffee','ကော်ဖီဆိုင်မှာ ကော်ဖီခွက်က တဖြည်းဖြည်း ကြီးလာတယ်။ ဝန်ထမ်းက နောက်ဆုတ်ပြီး လဲကျတယ်။',
  'At the café the coffee cup slowly grows. The employee backs away and falls over.'],
 ['Robot','ပန်းခြံမှာ စက်ရုပ်က ညာဘက်ပြေးပြီး ကခုန်တယ်။ ပြီးတော့ သေးသွားပြီး ပျောက်သွားတယ်။',
  'In the park the robot runs right and dances, then shrinks and vanishes.'],
 ['Cat','အိမ်မှာ ကြောင်က အိပ်ပျော်နေတယ်။ ကြောင်က နိုးလာပြီး အမြင့်ကြီးခုန်တယ်။ ကြောင်က ပြန်အိပ်တယ်။',
  'At home a cat sleeps. The cat wakes up and jumps high, then sleeps again.'],
 ['Wi-Fi','ဆာဗာခန်းမှာ Router က တုန်ပြီး ပျံတက်တယ်။ IT သမားက လက်ပြတယ်။',
  'In the server room the router shakes and flies up. The IT guy waves.'],
 ['Computer','ရုံးမှာ ကွန်ပျူတာက ပျက်သွားတယ်။ IT သမား ရောက်လာတယ်။ ကွန်ပျူတာ ပြန်ကောင်းသွားတယ်။ ဝန်ထမ်းက ရယ်တယ်။',
  'The computer breaks in the office. The technician arrives, the computer works again, the employee laughs.']
];

// Index matches the renderer. Keep prop names separate from broad topic
// matches such as "school" or "at home" so scenery never creates a prop.
const props = [
 ['Printer','Printer',/\bprinter\b|ပရင်တာ|ပရင့်တာ|မိတ္တူစက်/],
 ['Router','Router',/\b(?:wi[ -]?fi|router)\b|ဝိုင်ဖိုင်|ရောက်တာ/],
 ['ကော်ဖီခွက်','Cup',/\b(?:mug|coffee|cup|latte|espresso)\b|ကော်ဖီ|လက်ဖက်ရည်|ခွက်/],
 ['နာရီ','Clock',/\b(?:clock|alarm)\b|နာရီ/],
 ['ဖုန်း','Phone',/\b(?:phone|iphone|mobile|battery)\b|ဖုန်း|ဘက်ထရီ/],
 ['Server','Server',/\bserver\b|ဆာဗာ/],
 ['ATM','ATM',/\batm\b|ငွေထုတ်စက်/],
 ['အလေးတုံး','Weight',/\b(?:dumbbell|barbell|weight)\b|အလေးတုံး/],
 ['ပီဇာ','Pizza',/\bpizza\b|ပီဇာ/],
 ['ထီး','Umbrella',/\bumbrella\b|ထီး/],
 ['စာအုပ်','Book',/\bbook\b|စာအုပ်/],
 ['ကွန်ပျူတာ','Computer',/\b(?:computer|laptop|pc|monitor)\b|ကွန်ပျူတာ|လက်တော့|မော်နီတာ/],
 ['လက်ဆောင်','Gift',/\b(?:gift|present|box)\b|လက်ဆောင်|ဘူး/],
 ['စက်ရုပ်','Robot',/\brobot\b|စက်ရုပ်/],
 ['ကြောင်','Cat',/\b(?:cat|kitten)\b|ကြောင်(?!း|့)/]
];
const roles = {
 mover:['လူငယ်','Mover',/\b(?:young (?:men|man|guys?)|men|boys|movers?|villagers?)\b|လူငယ်(?:တွေ)?|လူရွယ်|ကောင်လေးတွေ|ယောက်ျားလေးတွေ|ရွာသား/],
 staff:['ဝန်ထမ်း','Employee',/\b(?:employee|staff|girl|boy|woman|man|lady|worker|teacher|friend|student|customer|boss|person|she)\b|ဝန်ထမ်း|ဝန်တမ်း|မိန်းကလေး|ကောင်မလေး|ကောင်လေး|ယောက်ျားလေး|သူငယ်ချင်း|သူမ|ဆရာမ|ကျောင်းသား|ကျောင်းသူ|ဧည့်သည်|သူဌေး/],
 tech:['IT သမား','Technician',/\b(?:it\s*(?:guy|man|support|staff|tech|engineer)|technician|tech|engineer|admin)\b|it\s*(?:သမား|ဆရာ|ဝန်ထမ်း|ကောင်လေး|သမားကြီး|သမားလေး|သမားက|က)|အိုင်တီ|နည်းပညာရှင်/]
};
const moves = {
 carry:['သယ်','Carry',/\b(?:carry|carries|carrying|haul|hauls|lug|lugs)\b|သယ်(?:လာ|သွား|ရင်း|နေ)?|(?<!ဝန်)ထမ်း(?:လာ|သွား|ရင်း)?/],
 chant:['သံပြိုင်အော်','Chant',/\b(?:chants?|chanting|shouts?|shouting)\b|အော်(?:ကြ|တယ်|သည်|နေ)?|သံပြိုင်/],
 glance:['မျက်စောင်းထိုး','Side-eye',/\b(?:side[ -]?eye|glances?|glares?|rolls? (?:her |his |their )?eyes|looks? sideways)\b|မျက်စောင်း(?:ထိုး)?|စောင်းကြည့်|စောင်းငဲ့/],
 balance:['လက်ကျန်စစ်','Check balance',/\b(?:check(?:s|ing)?|view(?:s|ing)?) (?:a |his |her |their |my |the )?(?:bank )?(?:account )?(?:balance|statement)\b|(?:ငွေ)?လက်ကျန်(?:ငွေ)?(?:ကို)?\s*စစ်/],
 dance:['ကခုန်','Dance',/\bdanc(?:e[sd]?|ing)\b|ကခုန်|အကက|ကပြ|ကနေတယ်|ကတယ်/],
 jump:['ခုန်','Jump',/\b(?:jump|hop|bounce)(?:s|ed|ped|ing|ping)?\b|ခုန်(?:တက်|ပေါက်)?/],
 spin:['လည်','Spin',/\b(?:spin(?:s|ning)?|spun|twirls?|rotates?|turns? around)\b|လှည့်ပတ်|လည်ပတ်|လည်ထွက်|လှည့်|ချာချာလည်|လည်(?!း)/],
 run:['ပြေး','Run',/\b(?:run(?:s|ning)?|ran|dash(?:es)?|sprints?)\b|ပြေး/],
 arrive:['ရောက်လာ','Enter',/\b(?:arrives?|enters?|walks? in|shows? up)\b|ရောက်လာ|ဝင်လာ|လျှောက်လာ/],
 retreat:['နောက်ဆုတ်','Back away',/\b(?:steps? back|backs? away|retreats?)\b|နောက်ဆုတ်|ဆုတ်ပြေး/],
 walk:['ရွှေ့','Move',/\b(?:walk|slide|move|roll|glide)(?:s|ed|ing)?\b|လမ်းလျှောက်|လျှောက်|လျှော|ရွှေ့|ရွေ့/],
 fall:['လဲကျ','Fall',/\b(?:falls?|fell|faints?|trips?|topples?|slips?|collapses?)\b|လဲကျ|လဲသွား|ချော်လဲ|လဲချ|မေ့လဲ|ပြုတ်ကျ/],
 stand:['ပြန်ထ','Stand',/\b(?:stands? up|gets? up|wakes? up|lands?)\b|ပြန်ထ|နိုးလာ|ထရပ်|ပြန်ဆင်း|ဆင်းသက်/],
 shake:['တုန်','Shake',/\b(?:shakes?|vibrates?|trembles?|shivers?|wobbles?)\b|တုန်|ခါယမ်း/],
 fly:['ပျံ','Fly',/\b(?:flies|fly|flew|floats?|levitates?|takes? off)\b|ပျံ|ဝဲတက်/],
 grow:['ကြီးလာ','Grow',/\b(?:grows?|expands?|gets? bigger)\b|ကြီးလာ|ကြီးသွား|ကြီးထွား/],
 shrink:['သေးသွား','Shrink',/\b(?:shrinks?|shrank|gets? smaller)\b|သေးသွား|သေးလာ|ကျုံ့/],
 vanish:['ပျောက်','Vanish',/\b(?:disappears?|vanish(?:es)?|fades? away)\b|ပျောက်/],
 appear:['ပေါ်လာ','Appear',/\b(?:reappears?|appears?|returns?)\b|ပေါ်လာ|ပြန်ပေါ်/],
 burst:['ပေါက်ကွဲ','Burst',/\b(?:explodes?|bursts?|pops?)\b|ပေါက်ကွဲ|ပေါက်ထွက်/],
 sleep:['အိပ်','Sleep',/\b(?:falls? asleep|sleeps?|naps?|dozes? off)\b|အိပ်ပျော်|အိပ်သွား|အိပ်နေ|အိပ်တယ်|အိပ်$/],
 wave:['လက်ပြ','Wave',/\bwaves?\b|လက်ပြ|လက်ဝှေ့ယမ်း/],
 laugh:['ရယ်','Laugh',/\b(?:laughs?|giggles?|chuckles?)\b|ရယ်(?:မော|တယ်|လိုက်|နေ|သည်|ပြ|ထွက်|သွား|$)/],
 shock:['လန့်','Gasp',/\b(?:gasps?|panics?|startled|shocked|surprised)\b|လန့်|အံ့သြ|အံ့ဩ/],
 pose:['အလှပြ','Pose',/\b(?:poses?|smiles?|winks?|handsome face)\b|ရုပ်.{0,6}ချောပြ|ပြုံး|အလှပြ|မျက်စိမှိတ်ပြ/],
 fix:['ကောင်းသွား','Fix',/\b(?:fix(?:es|ed)?|reboots?|restarts?|works? again)\b|ပြန်ကောင်း|ကောင်းသွား|ပြင်ပေး|ပြင်လိုက်/],
 jam:['ပျက်','Break',/\b(?:jam(?:s|med)?|breaks?|broken|stops? working|(?:doesn't|won't|does not) (?:work|print))\b|ပျက်သွား|ပျက်နေ|စက်ကျ|စာရွက်ညပ်|မထွက်|အလုပ်မလုပ်/],
 print:['စာရွက်ထုတ်','Print',/\bprint(?:s|ing|ed)?\b(?!\s*မ)|စာရွက်(?:တွေ|လေး|ကို|ပါ)?(?:ထုတ်|ထွက်)|ပရင့်ထုတ်|ပုံနှိပ်/],
 wait:['စောင့်','Wait',/\b(?:waits?|pauses?|freezes?)\b|ခဏရပ်|စောင့်/],
 talk:['ပြော','Speak',/\b(?:asks?|says?|answers?|replies|speaks?)\b|မေးတယ်|ပြောတယ်|ပြန်ဖြေ/]
};

function locationIn(s){
 const t=s.replace(/power *bank|ပါဝါဘဏ်/g,'');
 return Object.keys(places).map(k=>[k,t.search(places[k][2])]).filter(([,i])=>i>=0)
  .sort((a,b)=>a[1]-b[1])[0]?.[0];
}
function removeLocations(s){
 for(const p of Object.values(places)){
  s=s.replace(new RegExp(p[2].source,'g'),word=>/teacher|ဆရာမ/.test(word)?word:' ');
 }
 return s;
}
function tokens(s,entries){
 const found=[];
 for(const [key,item] of Object.entries(entries)){
  if(!item[2])continue;
  for(const hit of s.matchAll(new RegExp(item[2].source,'gu')))
   found.push({key,start:hit.index,end:hit.index+hit[0].length});
 }
 // Keep the longest token at an offset, e.g. "dance" (ကခုန်) before "jump" (ခုန်).
 found.sort((a,b)=>a.start-b.start||b.end-a.end);
 const out=[];
 for(const x of found)if(!out.length||x.start>=out[out.length-1].end)out.push(x);
 return out;
}

// Start a new cast and set at explicit cuts. The next scene cannot
// supply the first scene's subject or setting. Shield quoted dialogue and
// ratios like 9:16 from the direction and speaker parsers.
function direct(raw,override){
 const saved=[];
 const protectedText=raw.replace(/[“"]([^"”\n]+)[”"]/gu,(_,line)=>' «'+(saved.push(line)-1)+'» ');
 const parts=protectedText.split(/\b(?:transition(?:s|ing)?(?:\s+\w+){0,2}\s+(?:in)?to|cut(?:s|ting)? to|scene\s*\d+\s*[:.\-]|next scene|switch(?:es)? to)\b\s*|(?:^|\n)\s*(?:scene\s*\d+|အခန်း\s*[၀-၉0-9]+)\s*[:：\-.]|နောက်တစ်ခန်းမှာ|အခန်းပြောင်း|\s*->\s*|→/giu);
 const scenes=[],plan=[],skipped=[];
 for(const part of parts.map(v=>v.trim()).filter(Boolean).slice(0,20)){
  const scene=directScene(part,override,saved);
  skipped.push(...scene.skipped);
  if(!scene.plan.length){
   if(parts.length===1)return scene;
   if(!scene.skipped.length)skipped.push(part);
   continue;
  }
  if(plan.length>=10){skipped.push(part);continue}
  if(scene.plan.length>10-plan.length){scene.plan.length=10-plan.length;skipped.push(part)}
  for(const a of scene.plan){a.scene=scenes.length;a.id=scene.id;plan.push(a)}
  scenes.push(scene);
 }
 if(!scenes.length)return {...directScene('',override,saved),skipped};
 const total=plan.reduce((sum,a)=>sum+a.weight,0);
 let cursor=0;
 for(const a of plan){
  a.start=cursor;
  cursor+=16*a.weight/total;
  a.end=cursor;
 }
 plan[plan.length-1].end=16;
 return {...scenes[0],scenes,plan,skipped,text:plan.map(a=>a.caption)};
}
function directScene(raw,override,saved){
 const normalized=raw.normalize('NFC').trim();
 const input=normalized.toLowerCase(),carrying=moves.carry[2].test(input);
 const bare=removeLocations(carrying?input.replace(/\bbox(?:es)?\b|လက်ဆောင်ဘူး/g,' '):input);
 const quoteText=s=>s.replace(/«(\d+)»/g,(original,i)=>saved[i]??original).trim();
 const stageText=normalized.replace(/\b(\d+):(\d+)\b/g,'$1∶$2');
 const objects=tokens(bare,props);
 const id=objects.length?Number(objects[0].key):/\bprints?\b|စာရွက်ထုတ်|ပရင့်ထုတ်/.test(bare)?0:-1;
 const initial=locationIn(input)||(moves.balance[2].test(input)?'bank':null)||stories[id]?.[1]||({13:'server',14:'home'})[id]||'office';
 const plan=[],skipped=[];
 const names={...roles};
 if(id>=0)names.prop=props[id];
 let who=null,world=initial,hasDialogue=false;
 const add=(verb,owner,source,caption='')=>{
  if(plan.length>=10||!owner){skipped.push(source);return}
  const sign=/\bleft\b|ဘယ်(?:ဘက်|ဖက်)|ဘယ်သို့/.test(source)?-1:
    /\bright\b|ညာ(?:ဘက်|ဖက်)|ညာသို့/.test(source)?1:0;
  const repeat=/\b(?:thrice|three times|3 times)\b|(?:သုံး|၃|3)\s*(?:ကြိမ်|ခါ|ပတ်)/.test(source)?3:
    /\b(?:twice|two times|2 times)\b|(?:နှစ်|၂|2)\s*(?:ကြိမ်|ခါ|ပတ်)/.test(source)?2:1;
  const speed=/\b(?:fast|quickly|rapidly)\b|မြန်မြန်|အမြန်/.test(source)?1.55:
    /\bslow(?:ly)?\b|ဖြည်းဖြည်း|နှေးနှေး/.test(source)?.65:1;
  const weight=verb==='talk'?Math.max(1.1,Math.min(4,caption.length/26)):
    ({carry:2.4,chant:1.45,glance:1.32,balance:1.67,arrive:1.2,run:1.25,dance:1.6,fall:.85,burst:.9,shock:.8,wait:.6}[verb]||1)*Math.sqrt(repeat)/speed;
  plan.push({verb,who:owner,world:override==='auto'?world:override,sign,repeat,speed,
    high:/\bhigh\b|အမြင့်|မြင့်မြင့်/.test(source),weight,caption});
 };
 let people=tokens(bare,roles).map(x=>x.key);
 if(carrying&&!people.includes('mover')&&!/\b(?:woman|girl|lady|employee|technician)\s+carr|(?:ကောင်မလေး|ဝန်ထမ်း)က.{0,18}သယ်/u.test(bare))people.unshift('mover');
 const group=/\b(?:men|boys|movers|guys|villagers|friends)\b|လူငယ်တွေ|ရွာသားတွေ|ကောင်လေးတွေ|ယောက်ျားလေးတွေ/u.test(input);
 const furniture=/\b(?:furniture|chair|stool|seat|table)\b|ပရိဘောဂ|ကုလားထိုင်|ခုံ|စားပွဲ/.test(input);
 const boxes=/\bbox(?:es)?\b|ပုံး|သေတ္တာ|ဘူး/.test(input);
 const cargo=furniture?(boxes?'both':'chair'):'box';
 const spoken=stageText.match(/«(\d+)»/u);
 for(const line of stageText.split(/[\n|]+/).map(l=>l.trim()).filter(Boolean)){
  const dialogue=line.match(/^([^:：]{1,28})[:：]\s*(.+)$/u);
  if(dialogue){
   const speaker=dialogue[1].toLowerCase();
   who=tokens(speaker,roles)[0]?.key||(/^it$/.test(speaker)?'tech':who==='staff'?'tech':'staff');
   hasDialogue=true;
   add('talk',who,'',quoteText(dialogue[2]));
   if(id===0 && /ချောပြ|handsome face/i.test(dialogue[2])){
    add('pose',who,'');add('print','prop','');
   }
   continue;
  }
  const direction=line.toLowerCase()
   .replace(/«(\d+)»\s+(?=a young man\b)/g,'«$1», ')
   .replace(/\bside[ -]?eye\s+glances?\b/g,'side-eye')
   .replace(/\b(?:deadpan|unimpressed)\s*,\s*/g,' ')
   .replace(/\b(?:boxes?|furniture|chairs?)\s+and\s+(?=furniture|boxes?|chairs?)/g,'cargo ')
   .replace(/\b(?:while|as)\s+(?=(?:a |the )?(?:young )?(?:woman|girl|lady)\b)/g,', ')
   .replace(/\b(?:while )?(?:chanting|shouting)\b/g,carrying?' ':'chanting')
   .replace(/(?:လို့|ဆိုပြီး)\s*အော်(?:တယ်|ကြတယ်)?/g,carrying?' ':'အော်');
  for(const phrase of direction.replace(/«(\d+)»\s*\.?(?=\s*(?:a |the )?(?:young )?(?:woman|girl|lady)\b)/g,'«$1»,').split(/[.,!?;၊။]+|\b(?:and then|then|and|next|finally|after that)\b|ပြီးတော့|ပြီးနောက်|ပြီး|ထို့နောက်|နောက်ဆုံး|အဲဒီနောက်/gu)){
   const s=phrase.trim();if(!s)continue;
   const loc=locationIn(s);if(loc)world=loc;
   const text=removeLocations(carrying?s.replace(/\bbox(?:es)?\b/g,' '):s).replace(/\s+/g,' '),actors=tokens(text,names),actions=tokens(text,moves);
   if(!actions.length){
    if(actors.length)who=actors[0].key;
    let rest=text;
    for(const x of [...actors].reverse())rest=rest.slice(0,x.start)+' '+rest.slice(x.end);
    rest=rest.replace(/\b(?:in|at|inside|a|the|on|night|rainy|raining|is)\b|ညဘက်|မိုးရွာ|မှာ|ထဲ|က|နဲ့|သည်|လေး|ကြီး|\s/g,'');
    if(rest||tokens(text,props).some(p=>Number(p.key)!==id))skipped.push(s);
    continue;
   }
   let prev=0;
   for(let i=0;i<actions.length;i++){
    const {key:verb,start,end}=actions[i];
    const subjects=actors.filter(a=>a.start>=prev&&a.end<=start);
    const src=text.slice(prev,i===actions.length-1?text.length:end);
    const previous=prev;prev=end;
    if(/(?:\b(?:never|no|not|doesn't|don't|won't)\s*|မ)\s*$/.test(text.slice(previous,start))&&verb!=='jam'){skipped.push(s);continue}
    if(tokens(src,props).some(p=>Number(p.key)!==id)){skipped.push(s);continue}
    if(subjects.length)who=subjects[0].key;
    else if(/^he\b|^သူက/.test(text))who=people.includes('tech')?'tech':'staff';
    else if(/^it\b/.test(text)&&id>=0)who='prop';
    if(!who)who=id>=0?'prop':people[0];
    if(verb==='carry'&&(!who||who==='prop'))who='mover';
    if(verb==='glance'&&(!who||who==='prop'))who='staff';
    if(verb==='balance'&&(!who||who==='prop'))who='staff';
    let target=who;
    if(['print','fix','jam'].includes(verb)){
     if(verb==='print'?id!==0:![0,1,4,5,11].includes(id)){skipped.push(s);continue}
     target='prop';
    }
    if(['wave','pose','laugh','shock'].includes(verb)&&target==='prop'&&id<13)
     target=people[0]||'staff';
    const startCount=plan.length;
    add(verb,target,src);
    if(plan.length>startCount&&verb==='fix'&&who!=='prop')plan[plan.length-1].helper=who;
    if(plan.length>startCount){
     const beat=plan[plan.length-1];
     const quote=src.match(/«(\d+)»/u)||(verb==='carry'&&/chant|shout|အော်|သံပြိုင်/.test(input)?spoken:null);
     if(quote)beat.caption=saved[quote[1]]||'';
     if(verb==='carry'){beat.cargo=cargo;beat.group=group;beat.chant=!!quote||/chant|သံပြိုင်/.test(input)}
    }
   }
  }
 }
 // Keep the simple two/three-line dialogue shortcut when there are no stage directions.
 const lines=normalized.split(/[\n|]+/u).map(s=>s.trim()).filter(Boolean);
 if(!plan.length&&lines.length>=2&&lines.length<=3&&!hasDialogue&&!carrying){
  skipped.length=0;
  lines.forEach((caption,i)=>add('talk',i?'tech':'staff','',quoteText(caption)));
 }
 const cast=[...new Set([...people,...plan.map(a=>a.who)])];
 if(id>=0&&!cast.includes('prop'))cast.push('prop');
 const text=plan.map(a=>a.caption);
 return {plan,cast,id,group,cargo,carrying,hasWoman:/\b(?:girl|woman|lady)\b|ကောင်မလေး|မိန်းကလေး/.test(input),world:plan[0]?.world||initial,key:props[id]?.[1]||'Cast',text,
  known:!!plan.length,skipped,hasDialogue};
}
function beatAt(plan,t){return Math.max(0,plan.findIndex(a=>t<a.end||a===plan[plan.length-1]))}
function beatName(m,a,en){
 const name=(a.who==='prop'?props[a.id??m.id]:roles[a.who])[en];
 const dir=a.sign<0?' ←':a.sign?' →':'';
 return name+' · '+moves[a.verb][en]+dir+(a.repeat>1?' ×'+a.repeat:'');
}

// Replay a short list of transforms from rest, even when seeking backwards.
// No state from the previous frame is read. Position, size, visibility and
// device state persist into later beats. Gestures ease back to neutral.
function posesAt(m,t){
 const {sin,cos,PI,abs,min,max}=Math;
 const clamp=(v,l=0,h=1)=>min(h,max(l,v));
 const smooth=v=>clamp(v)**2*(3-2*clamp(v));
 const index=beatAt(m.plan,t),beat=m.plan[index],state={};
 if(m.scenes)m=m.scenes[beat.scene];
 const withMover=m.cast.includes('mover');
 for(const role of m.cast){
  const side=role==='prop'?0:role==='tech'||role==='staff'&&withMover?1:-1;
  const x=m.cast.length===1?0:side*(withMover?1.22:m.id<0?.72:1.13);
  const first=m.plan.find(a=>a.who===role);
  state[role]={x,y:0,z:side?-.12:.08,home:x,side,yaw:0,roll:0,size:1,visible:['arrive','appear'].includes(first?.verb)?0:1,
   nod:0,lean:0,turn:0,step:0,arm:0,shock:0,grin:0,blink:false,talk:0,ok:false,pages:0,sleep:0,spark:0};
 }
 for(const a of m.plan.slice(0,m.plan.indexOf(beat)+1)){
  const q=state[a.who],len=a.end-a.start;
  const u=clamp((t-a.start)/len),active=u<1;
  const p=clamp((u-.04)/.85),e=smooth(p),pulse=sin(PI*p);
  const loop=p*a.repeat%1,phase=2*PI*loop;
  const sign=a.sign||(q.x>.2?-1:1);
  const cycles=max(1,Math.round(len*1.35*a.speed)),wave=sin(p*2*PI*cycles)*pulse;
  switch(a.verb){
   case 'carry':{
    const dir=a.sign||1;
    q.cargo=a.cargo==='chair'?'chair':'box';q.group=a.group;
    q.x=dir*(-2.05+2.29*e);q.z=.14;
    q.step=sin(p*PI*2*max(2,Math.round(len*.94*a.speed)))*min(1,p*9,(1-p)*9);
    q.y=.067*abs(q.step);q.lean=-6;q.yaw=dir*42;
    q.turn=-dir*(16+12*e);q.nod=3*wave;q.grin=.8;q.talk=a.chant?abs(sin(t*15))*pulse:0;
    break;
   }
   case 'glance':{
    const look=smooth((p-.1)/.12)-.78*smooth((p-.77)/.18);
    q.glance=look;q.grin=-.9*look;q.nod=-6*look;q.turn=9*look;
    q.blink=p>.44&&p<.51;
    break;
   }
   case 'chant':q.grin=1;q.talk=abs(sin(15*t))*pulse;q.arm=pulse;q.nod+=10*wave;break;
   case 'balance':q.cargo='book';q.nod=27*e;q.shock=smooth((p-.48)/.18);q.lean+=6*wave;break;
   case 'walk':case 'run':case 'retreat':case 'arrive':{
    const run=a.verb==='run',enter=a.verb==='arrive';
    let dir=a.verb==='retreat'?q.side||-1:sign;
    let from=enter?(q.side||-dir)*3.35:q.x;
    let to=enter?q.home:clamp(q.x+dir*(run?2.4:1.18),-2.15,2.15);
    if(enter)q.visible=1;
    dir=Math.sign(to-from);
    // Offset walking paths in depth when crossing the centre of the stage.
    q.x=from+(to-from)*e;
    if(!enter&&m.cast.length>1)q.z=clamp(q.z+smooth(1-abs(q.x)/1.25)*(q.side?1.08:.28),-.12,1.15);
    let stride=sin(p*2*PI*max(2,Math.round(len*(run?2.25:1.28)*a.speed)))*Math.min(1,p*9,(1-p)*9);
    q.step=stride*(run?1.3:.9);q.y+=abs(stride)*(run?.17:.064);
    q.yaw+=(a.verb==='retreat'?-1:1)*dir*54*pulse;q.lean+=(run?18:6)*pulse;q.roll-=dir*6*pulse;
    break;
   }
   case 'jump':{
    const air=clamp((loop-.16)/.7);
    q.y+=(a.high?1.94:1.03)*4*air*(1-air);
    q.lean+=17*(sin(PI*clamp(loop/.16))+sin(PI*clamp((loop-.86)/.14)));
    q.arm+=1.42*sin(PI*air);q.step+=.63*sin(PI*air);
    if(a.sign)q.x+=sign*1.54*e;
    break;
   }
   case 'spin':q.yaw+=360*a.repeat*e*sign;q.arm+=pulse;q.roll+=6*pulse*sin(phase);break;
   case 'dance':q.x+=.28*wave;q.roll+=wave*17;q.arm+=pulse*(.92+.61*cos(cycles*p*PI*2));q.step+=wave;
    q.y+=.18*abs(wave);q.yaw+=37*wave;q.grin+=pulse;q.nod+=15*wave;break;
   case 'shake':q.x+=.102*pulse*sin(37*len*p);q.roll+=8*pulse*sin(27*len*p);q.shock+=pulse;break;
   case 'fall':{
    const k=clamp(p*1.34),r=k*k- .14*sin(PI*clamp((p-.75)*4));
    q.roll=-sign*86*r;q.arm+=pulse;q.shock+=r;
    q.y=.45*r*q.size;q.x-=sign*(q.side?.93:.48)*r;
    break;
   }
   case 'stand':q.roll*=1-e;q.y*=1-e;q.sleep*=1-e;q.shock*=1-e;q.x+=(q.home-q.x)*e;break;
   case 'sleep':q.sleep=e;q.roll+=9*e;break;
   case 'fly':q.y+=1.73*e+.1*wave;q.arm+=pulse;q.roll+=11*wave;break;
   case 'grow':q.size*=1+.58*e+.09*sin(PI*clamp((p-.57)*2.33));break;
   case 'shrink':q.size*=1-.61*e;break;
   case 'burst':case 'vanish':case 'appear':{
    const appear=a.verb==='appear',pop=a.verb==='burst';
    const fade=pop?smooth((p-.36)/.12):smooth((p-.08)/.79);
    q.visible=appear?fade:1-fade;
    q.yaw+=360*e;q.size*=1+(pop?.45:.13)*pulse;
    if(active&&p>.34&&p<1)q.spark=(p-.34)/.66;
    break;
   }
   case 'shock':q.shock+=min(1,3*pulse);q.y+=.32*sin(PI*clamp(p*2));q.lean-=17*pulse;q.arm+=1.25*pulse;break;
   case 'laugh':q.grin=1;q.lean+=wave*14;q.y+=abs(wave)*.076;q.talk=abs(wave);q.blink=pulse>.35;break;
   case 'wave':q.arm+=(1.18+.42*wave)*pulse;q.turn=17*wave;q.grin=pulse;break;
   case 'pose':q.grin=1;q.turn=q.cargo?-24:25*pulse;q.nod=-16*pulse;q.arm=1.1*pulse;q.blink=p>.5&&p<.67;break;
   case 'jam':q.ok=false;q.pages=0;q.roll+=7*wave;break;
   case 'fix':{
    q.ok=p>.52;q.y+=.14*abs(wave);
    const helper=state[a.helper];
    if(helper){helper.arm+=pulse*(1+.18*wave);helper.lean+=14*pulse;helper.nod+=9*pulse;helper.grin=e}
    break;
   }
   case 'print':q.ok=p>.08;q.pages=a.repeat*clamp((p-.08)/.92);q.x+=.019*wave;break;
   case 'talk':q.talk=abs(sin(15*t))*pulse;q.arm+=.67*pulse+.19*wave;q.nod+=7*wave;
    q.grin=/[?!？]|လား/.test(a.caption)?-.74:.83;break;
  }
  q.size=clamp(q.size,.28,1.85);q.x=clamp(q.x,-3.4,3.4);q.y=clamp(q.y,0,3.25);
 }
 const target=state[beat.who];
 for(const [role,q] of Object.entries(state)){
  q.focus=role===beat.who;
  q.nod+=21*q.sleep;q.lean+=12*q.sleep;
  q.eye=q.focus?-q.side*.35:clamp((target.x-q.x)*.9,-1,1);
  q.turn+=q.eye*18;
  if(q.glance){q.eye=(beat.sign||-1)*1.23*q.glance;q.turn+=q.eye*11}
  if(q.cargo&&!q.focus)q.turn=-q.yaw*.60;
  if(!q.focus)q.nod+=clamp((1-target.y-target.size)*17,-24,17);
 }
 return {state,index,beat,target};
}
