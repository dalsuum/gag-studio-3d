'use strict';
// node tests/director.cjs — run both the web assets and the standalone build.
// No npm packages or browser downloads needed.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const assert=require('node:assert/strict');
const read=name=>fs.readFileSync(path.join(__dirname,'..',name),'utf8');
const source=['stories','director','film','app'].map(k=>read('web/'+k+'.js'));
const html=read('Offline.html');
const bundled=[...html.matchAll(/<script>\n([\s\S]*?)\n<\/script>/g)].map(m=>m[1]);
assert.equal(bundled.length,4);
const song=fs.readFileSync(path.join(__dirname,'../web/score.mp3')).toString('base64');
bundled[3]=bundled[3].replace('data:audio/mpeg;base64,'+song,'score.mp3');
for(let i=0;i<4;i++)assert.ok(source[i]===bundled[i],'Run python3 build_offline.py');
for(let script of source.slice(0,3))vm.runInThisContext(script);

const verbs=text=>analyse(text).plan.map(x=>x.verb);
assert.deepEqual(verbs('ရုံးမှာ Printer က နှစ်ခါခုန်ပြီး လည်တယ်။ IT သမားက လန့်တယ်။ Printer က စာရွက်ထုတ်တယ်။'),['jump','spin','shock','print']);
assert.deepEqual(verbs('printer slides left and grows then disappears'),['walk','grow','vanish']);
assert.deepEqual(verbs('printer does not jump'),[]);
assert.deepEqual(verbs('Printer က မခုန်ဘူး'),[]);
assert.deepEqual(verbs('a satellite orbits Mars'),[]);
assert.deepEqual(verbs('the employee falls asleep'),['sleep']);
assert.deepEqual(verbs('a printer is jammed then a technician fixes it'),['jam','fix']);
assert.deepEqual(verbs('IT guy runs to the printer, the printer runs away, and the IT guy falls'),['run','run','fall']);
assert.deepEqual(verbs('ရုံးမှာ Printer က ကခုန်ပြီး ပျံတက်တယ်။'),['dance','fly']);
assert.equal(analyse('Printer').known,false);
assert.equal(analyse('Unsupported subject').id,-1);
assert.equal(analyse('the printer jumps, then flips a pancake').skipped.length,1);
assert.equal(analyse('printer jumps then a cat sleeps').plan.length,1);
assert.equal(verbs('a printer '+'jumps, '.repeat(11)).length,10);
assert.equal(analyse('a printer '+'jumps, '.repeat(11)).skipped.length,1);
const longPrompt='Create one original 16-second vertical 9:16 low-poly 3D comedy animation blending two connected comedic moments: an opening rural village setup where blocky young men carry boxes and furniture while chanting "Here we go!" as a young woman gives deadpan, unimpressed side-eye glances, transitioning cleanly into a Bank scene about checking a bank';
const village=analyse(longPrompt);
assert.equal(village.world,'village');
assert.equal(village.id,-1);
assert.deepEqual(village.plan.map(a=>[a.verb,a.who]),[['carry','mover'],['glance','staff']]);
assert.equal(village.cargo,'both');assert.equal(village.group,true);assert.equal(village.text[0],'Here we go!');
assert.ok(village.skipped.length);
const twoScenes=analyse(longPrompt+' balance after payday. The employee laughs.');
assert.ok(twoScenes.raw.length>360);assert.equal(twoScenes.scenes.length,2);
assert.deepEqual(twoScenes.plan.map(a=>a.world),['village','village','bank','bank']);
assert.equal(twoScenes.plan[2].verb,'balance');
assert.equal(posesAt(twoScenes,0).state.prop,undefined);
assert.equal(posesAt(twoScenes,15).state.mover,undefined);
const cut=analyse('In a village young men carry a chair → Bank ATM jumps twice.');
assert.equal(cut.scenes[1].id,6);assert.equal(cut.scenes[0].id,-1);
assert.equal(posesAt(cut,0).state.prop,undefined);
assert.ok(posesAt(cut,15).state.prop);
assert.deepEqual(analyse(ideas[0][1]).text,['တစ်ရွာမပြောင်း သူကောင်းမဖြစ်','ရွာမှာတော့ ရုပ်အဆိုးဆုံး…','ဒီရွာမှာတော့ ငါအချောဆုံး။']);
assert.equal(analyse('A girl waves in the village “Bank ATM”').id,-1);
assert.ok(html.includes('maxlength="6000"'));
const speech=analyse('ဝန်ထမ်း: Printer ဘာဖြစ်တာလဲ။\nIT သမား: ရုပ်ချောပြလိုက်ရင် ရတယ်ဗျ။');
assert.deepEqual(speech.plan.map(a=>[a.who,a.verb]),[['staff','talk'],['tech','talk'],['tech','pose'],['prop','print']]);
assert.equal(speech.text[0],'Printer ဘာဖြစ်တာလဲ။');
assert.deepEqual(analyse('first line\nsecond line').text,['first line','second line']);
assert.equal(analyse('printer jumps twice').plan[0].repeat,2);
assert.equal(analyse('Printer က သုံးခါခုန်တယ်').plan[0].repeat,3);
assert.equal(analyse('in a café a printer jumps, then spins at the gym').world,'cafe');
assert.deepEqual(analyse('in a café a printer jumps, then spins at the gym').plan.map(a=>a.world),['cafe','gym']);
assert.deepEqual(analyse('in the park the printer jumps then spins','hospital').plan.map(a=>a.world),['hospital','hospital']);
assert.ok(posesAt(analyse('printer moves left'),14).target.x<0);
assert.ok(posesAt(analyse('printer moves right'),14).target.x>0);
assert.ok(posesAt(analyse('printer grows then spins'),11).target.size>1.5);
assert.equal(posesAt(analyse('a cat sleeps then wakes up'),16).target.sleep,0);
assert.equal(posesAt(analyse('a cat sleeps then wakes up'),16).target.nod,0);
assert.equal(posesAt(analyse('a robot vanishes then reappears'),16).target.visible,1);
assert.equal(posesAt(analyse('a printer disappears'),16).target.visible,0);
assert.equal(posesAt(analyse('a printer prints twice'),16).target.pages,2);
assert.ok(analyse('IT guy walks quickly then jumps').plan[0].end<analyse('IT guy walks slowly then jumps').plan[0].end);
for(const [,mm,en] of ideas){
 const a=analyse(mm),b=analyse(en);
 for(const item of [a,b]){
  assert.ok(item.plan.length>1);assert.equal(item.plan.at(-1).end,16);
  assert.deepEqual(item.skipped,[]);
  for(let t=0;t<=16;t+=.25){
   const {state}=posesAt(item,t);
   for(const pose of Object.values(state))
    for(const [key,x] of Object.entries(pose))if(typeof x==='number')assert.ok(Number.isFinite(x),key);
  }
 }
 assert.equal(a.world,b.world);assert.equal(a.id,b.id);
 const shape=m=>m.plan.map(({verb,who,repeat,sign,world})=>[verb,who,repeat,sign,world]);
 assert.deepEqual(shape(a),shape(b));
}
let pixels,frames=0;
const ctx=new Proxy({
 createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),
 putImageData:im=>{pixels=im.data.slice();frames++},
 createRadialGradient:()=>({addColorStop(){}}),measureText:t=>({width:t.length*16})
},{get:(o,k)=>o[k]||function(){}});
const canvas={getContext:()=>ctx,width:180,height:320};
const draw=stage(canvas);
function frame(raw,t){draw(analyse(raw),t,false);return pixels}
const first=frame('office printer jumps then spins',3.75);
const other=frame('office printer spins then jumps',3.75);
assert.ok(first.some((v,i)=>v!==other[i]),'Reordering actions must change 3D pixels without captions');
frame('office printer jumps then spins',13);
const frameAgain=frame('office printer jumps then spins',3.75);
assert.ok(first.every((v,i)=>v===frameAgain[i]),'Seeking must reproduce identical geometry');
for(const model of [village,twoScenes,cut]){
 for(let t of [0,3,8,11,12,15])draw(model,t,true);
}
for(const [,s] of ideas){
 const model=analyse(s);for(const a of model.plan)draw(model,(a.start+a.end)*.5,true)
}
for(const p of props)draw(analyse(p[1]+' jumps'),7.5,false);
for(const s of stories){
 const m=analyse(s[3],'auto',s[0]);assert.equal(m.key,s[0]);assert.equal(m.plan,undefined);
 for(const t of [1,3,5.5,10,12,14])draw(m,t,true)
}
for(const place of Object.keys(places))draw(analyse('printer jumps',place),5,false);
console.log('Passed prompt, timing, dialogue, continuity and raster checks for',frames,'frames.');
