# gag-studio-3d

**Gag Studio** turns short Burmese or English prompts into 16-second, vertical 3D comedy clips. The browser renders the animation, captions and audio locally. No API key is required.

[မြန်မာလို အသုံးပြုနည်း](README-MM.txt) · [Local setup](README.txt)

Try typing **ကော်ဖီဆိုင်မှာ Wi-Fi နှေးလို့ IT သမားကို အကူအညီတောင်းတယ်**. The app selects a café and the Wi-Fi routine. Use two or three lines to supply your own dialogue.

## Quick start

Download the repository with **Code → Download ZIP** and extract it, or clone it with Git.

```bash
git clone https://github.com/dalsuum/gag-studio-3d.git
cd gag-studio-3d
```

- **Offline** — Open `Offline.html` directly in Chrome or Edge.
- **Windows** — With Python 3.8+ installed, double-click `Start-Windows.cmd`. The launcher opens the local URL and tries nearby ports if 8787 is busy.
- **Ubuntu** — Run `bash start-ubuntu.sh` and open [localhost:8787](http://localhost:8787/). Press Ctrl+C to stop.

## Ubuntu VM on Proxmox

Run the installer inside the Ubuntu guest. The guest needs Python 3 and systemd.

```bash
sudo bash install-ubuntu.sh --lan
```

The installer selects a single private IPv4 address, installs the app into `/opt/gagstudio`, enables the service at boot and prints the URL for your laptop. If the VM has multiple private IP addresses, use the following command with its actual LAN address.

```bash
sudo bash install-ubuntu.sh 192.168.252.50 8787
sudo systemctl status gagstudio --no-pager
```

LAN mode serves plain HTTP without sign-in. Use a trusted network and limit access to the intended clients. The installer leaves firewall rules unchanged. To keep the server on loopback, run the installer without arguments and use the SSH forwarding instructions in [README-MM.txt](README-MM.txt).

## Make a clip

1. Type an idea, or pick an example. Keyword matching selects from 13 built-in routines and 10 locations. You can override either selection.
2. Adjust the three dialogue beats, captions and sound, then select **Create video**.
3. Select **Download video** and keep the tab visible for 16 seconds. The browser saves a 720 × 1280 MP4 or WebM, depending on codec support.

The soundtrack includes instrumental music and sound effects. Dialogue appears as captions. The server serves static files, and the browser handles prompts and exports.

## Source

| File | Purpose |
| --- | --- |
| [web/stories.js](web/stories.js) | Bilingual prompts, routines and background selection |
| [web/film.js](web/film.js) | 3D renderer, camera, characters, animation and captions |
| [web/app.js](web/app.js) | Playback, audio mixing and recording |
| [web/index.html](web/index.html) | Editor and responsive layout |
| [server.py](server.py) | Local Python server and health endpoint |
| [build_offline.py](build_offline.py) | Rebuild the self-contained HTML from the web assets |

The server reads assets at startup. Restart it after editing the files in `web/`. Rebuild the portable edition with `python3 build_offline.py`. On Windows use `py -3 build_offline.py`.

To check the package, run `python3 server.py --check`. While the local server is running, [the health endpoint](http://localhost:8787/healthz) should return `Gag Studio OK`.

Bundled font licenses are included for [DM Sans](web/OFL-DM.txt) and [Noto Sans Myanmar](web/OFL.txt).
