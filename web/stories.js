"use strict";
const places={
office:['ရုံးခန်း','Office',/office|workplace|company|ရုံး|ကုမ္ပဏီ/],
server:['ဆာဗာခန်း','Server room',/server room|data ?cent(er|re)|ဆာဗာခန်း|ကွန်ရက်ခန်း/],
cafe:['ကော်ဖီဆိုင်','Café',/café|cafe|coffee shop|ကော်ဖီဆိုင်|လက်ဖက်ရည်ဆိုင်/],
home:['အိပ်ခန်း','Bedroom',/bedroom|at home|အိပ်ခန်း|အိမ်မှာ|အိမ်ထဲ|အိမ်က/],
park:['ပန်းခြံ','Park',/park|outdoor|garden|ပန်းခြံ|ကစားကွင်း|လမ်းပေါ်|အပြင်မှာ/],
school:['စာသင်ခန်း','Classroom',/classroom|school|teacher|ကျောင်း|စာသင်|ဆရာမ/],
gym:['အားကစားခန်းမ','Gym',/gym|workout|အားကစားရုံ|အားကစားခန်းမ/],
kitchen:['မီးဖိုချောင်','Kitchen',/kitchen|မီးဖို|စားဖို/],
bank:['ဘဏ်','Bank',/\bbank\b|ဘဏ်/],
hospital:['ဆေးခန်း','Clinic',/hospital|clinic|ဆေးခန်း|ဆေးရုံ/]
};
const stories=[
['Printer','office',/print|ပရင်တာ|ပရင့်|ပရင့်|စာရွက်ထုတ်|ပုံနှိပ်|မိတ္တူ/,
 'IT သမား ရုပ်ချောပြမှ စာရွက်ထွက်တဲ့ Printer',
 'အစ်ကိုက IT သမားဆိုတော့ Printer ပြင်တတ်လား။ Print မထွက်လို့။','ပြင်စရာ မလိုဘူးဗျ။','Printer ဘေးနား လာပြီး ရုပ်လေးချောပြလိုက်ရင် ရပြီ။',
 'The printer only works when the IT guy shows his handsome face.','You work in IT, right? Can you fix this printer?', 'No need to fix it.', 'It just needs to see my handsome face.'],
['Wi-Fi','server',/wi[ -]?fi|internet|router|network|ဝိုင်ဖိုင်|အင်တာနက်|လိုင်းကျ|လိုင်းမ|ကွန်ရက်|လိုင်းနှေး/,
 'Wi-Fi နှေးလို့ အမြန်ဆုံးနေရာ ရှာပေးတဲ့ IT သမား',
 'Wi-Fi အမြန်ဆုံးရတဲ့နေရာ ဘယ်နားလဲ။','ဒီနားလေးကို တိုးလာ။','ကဲ… Router ပေါ်ပဲ တက်ရပ်လိုက်တော့။',
 'IT finds the best spot for Wi-Fi.','Where do I get the best Wi-Fi?', 'Closer. A little closer…', 'Perfect. Just stand on the router.'],
['Coffee','cafe',/coffee|caffeine|latte|espresso|ကော်ဖီ|လက်ဖက်ရည်|ကဖိန်း/,
 'ကော်ဖီ တစ်ခွက်ပဲ သောက်မယ်ဆိုတဲ့ သူငယ်ချင်း',
 'ဒီနေ့ရော ကော်ဖီ ဘယ်နှခွက် သောက်မှာလဲ။','တစ်ခွက်တည်းပါ။','ခွက်အရွယ်အစားတော့ မပြောထားဘူးနော်။',
 'Just one cup of coffee. Nobody said how big.', 'How many coffees today?', 'Just one cup.', 'We never agreed on the size.'],
['Alarm','home',/alarm|snooze|wake|sleep|အိပ်|နှိုး|နိုး|နာရီ/,
 'မနက်စောစောထတဲ့ နာရီနဲ့ အိပ်ပျော်နေတဲ့ ပိုင်ရှင်',
 'မနက် ငါးနာရီဆို ထပြီဆို။','ဟုတ်တယ်လေ…','နာရီက ထမြည်တာ။ ကျွန်တော်က ဆက်အိပ်တာ။',
 'My alarm gets up at five. I stay asleep.', 'Up at five every morning?', 'Like clockwork.', 'The clock gets up. I go back to sleep.'],
['Battery','office',/charg|battery|phone|mobile|iphone|ဖုန်း|ဘက်ထရီ|အားသွင်း|ပါဝါဘဏ်/,
 'ဖုန်းအားသွင်းဖို့ Power Bank ငှားလိုက်တယ်',
 'ဖုန်းအား တစ်ရာခိုင်နှုန်းပဲ ကျန်တော့တယ်။','ငါ့ Power Bank ယူလိုက်။','သူလည်း အဖော်ရတာပေါ့။',
 'Borrowing a power bank when your battery is at one percent.', 'My phone is down to 1%.', 'Take my power bank.', 'Now they can die together.'],
['Server','server',/server|cloud|backup|firewall|ဆာဗာ|ဒေတာ|ဘက်အပ်/,
 'Server ပူလို့ အအေးပေးတဲ့ IT သမား',
 'Server အရမ်းပူနေပြီ။ ဘယ်လိုလုပ်မလဲ။','အအေးပေးမယ်လေ။','ရေခဲတုံးကြီး တစ်တုံးဆို လောက်ပြီမလား။',
 'IT cools down a hot server.', 'The server is overheating!', 'Time for liquid cooling.', 'Still frozen, so it should be safe.'],
['ATM','bank',/atm|money|wallet|salary|cash|လစာ|ပိုက်ဆံ|လက်ကျန်|ငွေထုတ်|ဘဏ်/,
 'လစာထုတ်ပြီး ဘဏ်လက်ကျန် စစ်လိုက်တဲ့အခါ',
 'လစာဝင်ပြီ။ လက်ကျန် စစ်ကြည့်ပါဦး။','သုညတွေ အများကြီးပဲ။','ရှေ့မှာ ဂဏန်းတစ်လုံးမှ မပါတာပဲ ဆိုးတယ်။',
 'Checking my bank balance after payday.', 'Payday! How much is in there?', 'So many zeroes…', 'I just wish there was a number in front.'],
['Gym','gym',/gym|weight|lift|exercise|work[ -]?out|အလေး|လေ့ကျင့်ခန်း|အားကစား|ဝိတ်ချ/,
 'Gym မှာ အလေးဆုံးတုံးကို မဖို့ ကြိုးစားနေတယ်',
 'ဒီနေ့ ဘယ်လောက် မနိုင်ပြီလဲ။','ဒါကြီးတော့ မနိုင်သေးဘူး။','အပေါ့ဆုံးလေးကနေ ပြန်စမယ်။',
 'A beginner tries to lift the heaviest weight in the gym.', 'How much can you lift?', 'Maybe not this much…','Let’s start small. Really small.'],
['Pizza','kitchen',/pizza|food|cook|eat |cake|snack|dinner|ပီဇာ|စားစရာ|ချက်ပြုတ်|ဗိုက်ဆာ|အစားအစာ|ထမင်း|မုန့်/,
 'ပီဇာ တစ်စိတ်လောက် ကျွေးပါဆိုတဲ့ သူငယ်ချင်း',
 'ပီဇာ တစ်စိတ်လောက် ကျွေးပါလား။','တစ်စိတ်ပဲနော်။','အလယ်ကနေ တစ်စိတ်လုံး ယူသွားတာလား။',
 'That friend who only wants one slice of your pizza.', 'Can I have one slice?', 'Just one, okay?', 'You took the entire middle!'],
['Rain','park',/rain|umbrella|weather|မိုးရွာ|မိုးလေ|ထီး|မိုးမရွာ/,
 'ထီးဆောင်းလိုက်တိုင်း မိုးတိတ်သွားတယ်',
 'ထီး ဘာလို့ ဆောင်းထားတာလဲ။ မိုးမှ မရွာတာ။','ခဏလေး ကြည့်နေ။','တွေ့လား။ ထီးပိတ်တာနဲ့ ရွာတော့တာပဲ။',
 'It only rains when I put the umbrella away.', 'Why bring an umbrella? It’s sunny!', 'Just watch.', 'It waits for me to put it away.'],
['Exam','school',/exam|study|school|class|homework|book|ကျောင်း|အိမ်စာ|သင်ခန်းစာ|စာအုပ်|စာမေးပွဲ|စာကျက်|စာဖတ်/,
 'စာမေးပွဲအတွက် တစ်ညတည်းနဲ့ စာအုပ်ပြီးအောင် ဖတ်မယ်',
 'မနက်ဖြန် စာမေးပွဲနော်။ စာဘယ်လောက် ကျန်သေးလဲ။','တစ်အုပ်လေးပဲ ကျန်တာပါ။','အဲ့ဒီ တစ်အုပ်လေးက ဒီလောက်ပဲ။',
 'One little book left before the exam.', 'How much reading is left?', 'One little book.', 'Very, very little.'],
['Computer','office',/computer|laptop|windows|reboot|restart|mouse|monitor|desktop|bug|zoom|meeting|ကွန်ပျူတာ|လက်တော့|မော်နီတာ|စက်ဟန်း|မီးပလပ်|အစည်းအဝေး/,
 'IT သမား ရောက်လာတာနဲ့ အလိုလိုကောင်းသွားတဲ့ ကွန်ပျူတာ',
 'စက်က လုံးဝမတက်တော့ဘူး။ လာကြည့်ပေးပါဦး။','အခု ကောင်းနေပါပြီဗျ။','အစ်ကို ပြန်ရင်ရော ဘယ်လိုလုပ်မလဲ။',
 'The computer behaves when IT arrives.', 'My computer won’t even start!', 'Works fine for me.', 'But what happens when you leave?'],
['Surprise','office',/gift|surprise|လက်ဆောင်/,'လက်ဆောင်ဘူးထဲမှာ နောက်တစ်ဘူး','ဘာလက်ဆောင် ပေးမှာလဲ။','ဖွင့်ကြည့်လေ။','ဟင်… ဘူးထဲမှာ ဘူးပါလား။',
 'A surprise box inside another surprise box.', 'What’s in the box?', 'Open it.', 'Another box?!']
];
function analyse(raw,override='auto',action='auto'){
 const lines=raw.trim().split(/\n+|\s*\|\s*/).filter(Boolean).map(s=>s.trim().replace(/^[^:：]{1,28}[:：]\s*/,''));
 const input=raw.trim().normalize('NFC').toLowerCase(),mm=/[\u1000-\u109f]/.test(raw);
 const loc=Object.keys(places).map(k=>[k,input.replace(/power *bank|ပါဝါဘဏ်/g,'').search(places[k][2])]).filter(o=>o[1]>=0).sort((a,b)=>a[1]-b[1])[0]?.[0];
 const subject=loc?input.replace(places[loc][2],''):input;
 const match=stories.find(s=>s[0]===action)||stories.find(s=>s[2].test(subject))||stories.find(s=>s[2].test(input))||stories[({gym:7,school:10,server:5,bank:6,cafe:2,kitchen:8})[loc]];
 const s=match||stories[12],world=override==='auto'?(loc||s[1]):override;
 let text=mm?s.slice(4,7):s.slice(8);
 if(!match)text=[lines[0]||'',mm?'ဒါဆို…':'In that case…',mm?'နောက်တစ်ဘူး ထပ်ဖွင့်ကြည့်ဦး။':'Try opening another box!'];
 const quotes=Array.from(raw.matchAll(/[“"]([^"”]+)[”"]/g),x=>x[1]);
 if(lines.length===1&&quotes.length>=2)lines.splice(0,1,...quotes);
 if(lines.length>=3) text=[lines[0],lines[1],lines.slice(2).join(' ')];
 if(lines.length===2){
   let parts=lines[1].split(/(?<=။|!|\?|\.)\s*/u).filter(Boolean);
   if(parts.length===1)parts=lines[1].split(/\s*[,၊]\s*/u).filter(Boolean);
   text=parts.length>=2?[lines[0],parts[0],parts.slice(1).join(' ')]:[lines[0],'',lines[1]];
 }
 let hash=103;for(const c of input)hash=(hash*31+c.charCodeAt(0))>>>0;
 return {raw,id:stories.indexOf(s),key:s[0],world,text,hash,known:!!match,night:/night|midnight|ညဘက်|ညမှာ|ညအချိန်|သန်းခေါင်/.test(input),rain:/မိုးရွာ|raining|rainy/.test(input),male:/\b(man|boy|brother|he)\b|ယောက်ျားလေး|ကောင်လေး/.test(input),color:/\bred\b|အနီ/.test(input)?0xe34c45:/\bblue\b|အပြာ/.test(input)?0x2766cc:/\byellow\b|အဝါ/.test(input)?0xf6a72b:null};
}
