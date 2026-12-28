#!/usr/bin/env bash
set -euo pipefail
cd -- "$(dirname -- "$0")"
if [[ "$EUID" -ne 0 ]]; then
    echo "Run with sudo inside the Ubuntu VM." >&2
    exit 1
fi
if [[ ! -d /run/systemd/system ]]; then
    echo "This installer needs systemd. For a foreground session use bash start-ubuntu.sh." >&2
    exit 1
fi
if [[ ! -x /usr/bin/python3 ]]; then echo "Install python3 first." >&2; exit 1; fi
if (( $# > 2 )); then echo "Usage: sudo bash install-ubuntu.sh [private_IP|--lan] [port]" >&2; exit 2; fi
bind="${1:-127.0.0.1}"
port="${2:-8787}"
if [[ "$bind" == '--lan' ]]; then
    bind="$(/usr/bin/python3 -I - <<'PY'
import ipaddress, subprocess, sys
nets = [ipaddress.ip_network(n) for n in ('10.0.0.0/8','192.168.0.0/16','172.16.0.0/12')]
values = subprocess.check_output(['hostname','-I'], text=True).split()
hits = [i for i in values if any(ipaddress.ip_address(i) in net for net in nets)]
if len(hits)!=1:
    sys.exit('Expected one private address. Run hostname -I and specify the VM IP instead of --lan.')
print(hits[0])
PY
)"
fi
if [[ "$bind" == localhost ]]; then bind='127.0.0.1'; fi
[[ "$bind" =~ ^[0-9]+\.[0-9]+\.[0-9]+\.[0-9]+$ && "$port" =~ ^[1-9][0-9]{3,4}$ ]] || { echo "Invalid address or port." >&2; exit 2; }
/usr/bin/python3 -I -B server.py --bind "$bind" --port "$port" --check
/usr/bin/python3 -I - "$bind" <<'PY'
import socket, sys
with socket.socket() as sock:
    sock.bind((sys.argv[1],0))
PY
target=/opt/gagstudio
unit=/etc/systemd/system/gagstudio.service
conf=/etc/gagstudio.env
if [[ ! -f "$target/.gagstudio-managed" && ( -e "$target" || -e "$unit" || -e "$conf" ) ]]; then
    echo "Existing unrelated Gag Studio path found. No changes made." >&2
    exit 1
fi
install -d -m 0755 "$target" "$target/web"
install -m 0644 /dev/null "$target/.gagstudio-managed"
install -m 0644 server.py "$target/server.py"
install -m 0644 web/{index.html,app.js,film.js,director.js,stories.js,dm.ttf,mm.ttf,score.mp3,OFL.txt,OFL-DM.txt} "$target/web/"
install -m 0644 gagstudio.service "$unit"
printf 'GAG_HOST=%s\nGAG_PORT=%s\n' "$bind" "$port" > "$conf"
chmod 0644 "$conf"
systemctl daemon-reload
systemctl enable gagstudio.service
systemctl restart gagstudio.service
/usr/bin/python3 -I - "$bind" "$port" <<'PY'
from http.client import HTTPConnection
import sys,time
h,p=sys.argv[1:]
for i in range(20):
    try:
        c=HTTPConnection(h,int(p),timeout=1)
        c.request('GET','/healthz')
        r=c.getresponse()
        if r.status==200 and r.read()==b'Gag Studio OK\n':
            print(f'Open http://{h}:{p}/')
            break
    except OSError:
        pass
    finally:
        c.close()
    time.sleep(.3)
else:
    sys.exit('Check sudo journalctl -u gagstudio -n 30 --no-pager. Check the VM address and port.')
PY
