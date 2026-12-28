Gag Studio 3D  |  Windows 11 နဲ့ Ubuntu VM တွင် အသုံးပြုနည်း
=========================================================

ပထမဆုံး ZIP ကို Extract All လုပ်ပါ။ GagStudio ဖိုင်တွဲထဲမှာ အောက်ပါအတိုင်း လုပ်ပါ။
Local server အတွက် Python 3.8 နှင့်အထက် လိုပါတယ်။ pip, Node.js, GPU, API Key မလိုပါ။
ဇာတ်ကွက်နဲ့ ဗီဒီယိုကို ဖွင့်သုံးနေတဲ့ browser ကနေ ထုတ်ပေးပါတယ်။

၁။ Windows 11 မှာ ကိုယ်တစ်ယောက်တည်း သုံးရန်
------------------------------------------
Start-Windows.cmd ကို နှစ်ချက်နှိပ်ပါ။ Default browser အလိုအလျောက် ပွင့်လာပါမယ်။
ပုံမှန်လိပ်စာက http://localhost:8787/ ပါ။ မပွင့်ရင် http://127.0.0.1:8787/ ကို သုံးပါ။
Port 8787 ကို သုံးနေပြီးသားဖြစ်ရင် နောက်ထပ် port တစ်ခုကို အလိုအလျောက်ရွေးပေးပါတယ်။
အဲဒီအခါ command window မှာ ပြထားတဲ့ လိပ်စာကို ဖွင့်ပါ။
သုံးနေစဉ် command window ကို ဖွင့်ထားပါ။ Server ရပ်ချင်ရင် Ctrl+C နှိပ်ပါ။

Python ရှိမရှိ PowerShell မှာ စစ်ပြီး ကိုယ်တိုင်လည်း ဖွင့်နိုင်ပါတယ်။

    py -3 --version
    py -3 server.py --open --next-free

py အစား python ကိုလည်း သုံးနိုင်ပါတယ်။ Python မရှိသေးရင်
https://www.python.org/downloads/windows/ ကနေ Python 3 ထည့်ပါ။
Server မဖွင့်ဘဲ တိုက်ရိုက်သုံးချင်ရင် Offline.html ကို Chrome သို့မဟုတ် Edge မှာ ဖွင့်ပါ။

၂။ Ubuntu မှာ တစ်ကြိမ် စမ်းသုံးရန်
--------------------------------
Proxmox သုံးရင် Ubuntu VM ထဲမှာပဲ အောက်က command တွေကို run ပါ။
Laptop ကနေ VM ကို သွားလို့ရတဲ့ network ဖြစ်ဖို့ လိုပါတယ်။
ZIP ဖိုင်ကို VM ပေါ်တင်ပြီး ZIP ရှိတဲ့နေရာမှာ Terminal ဖွင့်ပါ။
python3 နဲ့ unzip ရှိပြီးသားဆိုရင် ပထမ command နှစ်ကြောင်းကို ကျော်ပါ။

    sudo apt update
    sudo apt install -y python3 unzip
    unzip GagStudio-Local.zip
    cd GagStudio

Ubuntu စက်ထဲက browser တစ်ခုတည်းမှာ သုံးရန်

    bash start-ubuntu.sh

အဲဒီ Ubuntu စက်မှာ http://localhost:8787/ ကို ဖွင့်ပါ။
Laptop ကနေ Ubuntu VM ကို LAN ကတစ်ဆင့် ဆက်ချင်ရင်

    hostname -I
    bash start-ubuntu.sh --bind 192.168.252.50 --port 8787

192.168.252.50 နေရာမှာ VM ရဲ့ တကယ့် private IPv4 ကို သုံးပါ။
Laptop browser မှာ http://192.168.252.50:8787/ ပုံစံနဲ့ ဖွင့်ပါ။
Server ရပ်ရန် Ctrl+C နှိပ်ပါ။ နောက်တစ်ဆင့်မှာ service တင်မယ်ဆိုရင် အရင်ရပ်ပါ။

၃။ Proxmox ပေါ်က Ubuntu VM မှာ အလိုအလျောက် စတင်ရန်
-------------------------------------------------
အောက်က command တစ်ကြောင်းကို GagStudio ဖိုင်တွဲထဲမှာ run ပါ။

    sudo bash install-ubuntu.sh --lan

VM မှာ private IPv4 တစ်ခုတည်းရှိရင် အလိုအလျောက် ရွေးပေးပါတယ်။
ထွက်လာတဲ့ URL ကို Windows laptop ရဲ့ Chrome သို့မဟုတ် Edge မှာ ဖွင့်ပါ။
Private IPv4 တစ်ခုထက်ပိုရင် ဒါမှမဟုတ် port ပြောင်းချင်ရင် အောက်ပါအတိုင်း သတ်မှတ်ပါ။

    hostname -I
    sudo bash install-ubuntu.sh 192.168.252.50 8787

ဥပမာ IP ကို ကိုယ့် VM ရဲ့ IP နဲ့ အစားထိုးပါ။ Proxmox host ရဲ့ IP ကို မသုံးပါနဲ့။
VM ရဲ့ IP ပြောင်းသွားရင် IP အသစ်နဲ့ installation command ကို ပြန် run ပါ။
တည်ငြိမ်တဲ့ IP သို့မဟုတ် DHCP reservation သုံးနိုင်ပါတယ်။
App ကို /opt/gagstudio ထဲထည့်ပြီး /etc/gagstudio.env မှာ IP နဲ့ port ကို မှတ်ထားပါတယ်။
Service က Ubuntu VM boot တက်တိုင်း ပြေးပါမယ်။ Proxmox host ရဲ့ setting တွေကို မပြောင်းပါ။

    sudo systemctl status gagstudio --no-pager
    sudo journalctl -u gagstudio -n 30 --no-pager
    sudo systemctl restart gagstudio
    sudo systemctl disable --now gagstudio
    sudo systemctl enable --now gagstudio

အပေါ်က command တွေက အခြေအနေစစ်ရန်၊ မှတ်တမ်းကြည့်ရန်၊ ပြန်စရန်၊
ရပ်ပြီး auto-start ပိတ်ရန်၊ ပြန်ဖွင့်ရန် အသီးသီး ဖြစ်ပါတယ်။

၄။ Laptop မှာ localhost ကို သုံးချင်ပြီး Server ကို VM ပေါ်မှာထားချင်ရင်
--------------------------------------------------------------------
Ubuntu မှာ SSH သုံးနိုင်ပြီးသားဆိုရင် LAN mode အစား အောက်ပါနည်းကို သုံးနိုင်ပါတယ်။
Ubuntu VM မှာ GagStudio ဖိုင်တွဲအတွင်း

    sudo bash install-ubuntu.sh

Laptop PowerShell မှာ အသုံးပြုသူနာမည်နဲ့ IP ကို ပြင်ပြီး run ပါ။

    ssh -N -L 127.0.0.1:8787:127.0.0.1:8787 username@192.168.252.50

PowerShell ကို ဖွင့်ထားပြီး laptop မှာ http://localhost:8787/ သို့ ဝင်ပါ။
ဒီနည်းနဲ့ဆို VM ရဲ့ web port ကို LAN မှာ ဖွင့်ပေးစရာမလိုပါ။
SSH ချိတ်ထားစဉ် laptop ရဲ့ အခြား local server နဲ့ တူညီတဲ့ port မသုံးပါနဲ့။

၅။ စမ်းသုံးရန်
--------------
ဥပမာ “ကော်ဖီဆိုင်မှာ Wi-Fi နှေးလို့ IT သမားကို အကူအညီတောင်းတယ်” လို့ ရေးပါ။
စာနှစ်ကြောင်း သို့မဟုတ် သုံးကြောင်း ခွဲရေးရင် ကိုယ့်စကားပြောခန်းကို စာတန်းထိုးပေးမယ်။
“ဗီဒီယို ဖန်တီးမယ်” နဲ့ ပြန်ကြည့်ပြီး “ဗီဒီယို သိမ်းမယ်” ကိုနှိပ်ပါ။
သိမ်းနေစဉ် ၁၆ စက္ကန့်ခန့် အဲဒီ tab ကို ဖွင့်ထားပါ။
MP4 သို့မဟုတ် WebM အဖြစ် browser ရဲ့ download နေရာထဲ သိမ်းပေးပါမယ်။
Server ပေါ်မှာ ဗီဒီယို၊ စာသားနဲ့ project တွေကို သိမ်းမထားပါ။
စကားလုံးတွေအရ ဇာတ်ကွက် ၁၃ မျိုး၊ နောက်ခံ ၁၀ မျိုးထဲက ရွေးပေးတဲ့ ဗားရှင်းပါ။
မြန်မာစာတန်း၊ တေးသံနဲ့ အသံသက်ရောက်မှုတွေ ပါပါတယ်။ လူပြောသံ မပါပါ။

၆။ ချိတ်လို့မရရင်
-----------------
LAN mode မှာ VM IP မှန်မမှန်၊ laptop ကနေ VM အထိ route ရှိမရှိ စစ်ပါ။
Windows PowerShell မှာ ကိုယ့် VM IP ကို အစားထိုးသုံးပါ။

    Test-NetConnection 192.168.252.50 -Port 8787

VM နဲ့ Proxmox firewall တွေမှာ laptop ရဲ့ IP ကနေ ရွေးထားတဲ့ TCP port ဆီ
ချိတ်ခွင့် ရှိမရှိ စစ်ပါ။ Installer က firewall နဲ့ port forwarding ကို မပြောင်းပါ။
ဒီ app မှာ login နဲ့ HTTPS မပါလို့ ယုံကြည်ရတဲ့ ကိုယ်ပိုင် LAN ထဲမှာသာ သုံးပါ။
Internet ပေါ်သို့ port forward မလုပ်ပါနဲ့။ VM IP နဲ့ ဖွင့်ထားရင် /healthz ကို
ထပ်ဖြည့်ပြီး Gag Studio OK ပြန်လာမလာ စမ်းနိုင်ပါတယ်။
