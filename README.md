# gag-studio-3d

**Gag Studio** turns short Burmese or English prompts into 16-second, vertical 3D comedy clips. The browser renders the animation, captions and audio locally. No API key is required.

[မြန်မာလို အသုံးပြုနည်း](README-MM.txt) · [Local setup](README.txt)

Try **ရုံးမှာ Printer က နှစ်ခါခုန်ပြီး လည်တယ်။ IT သမားက လန့်တယ်။ Printer က စာရွက်ထုတ်တယ်။** Then try **ရုံးမှာ Printer က လည်ပြီး လဲကျတယ်။ ပြန်ထပြီး ပျံတက်တယ်။** The same printer follows two different sets of directions.

The default **From prompt** mode uses local rules to turn recognizable actions into a timeline. The renderer calculates movement, camera shots and effects for those actions. It does not use a generative AI model, download footage or send the prompt to a service. The original 13 fixed routines remain available as explicit presets.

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

## Update a running Ubuntu service

Run these commands in your existing Git checkout on the Ubuntu guest, substituting the same IP address and port used during installation.

```bash
git pull --ff-only
sudo bash install-ubuntu.sh 192.168.252.50 8787
```

If you installed from a ZIP, extract the latest release of the source into a new directory and run the installer there. The installer copies the web files and restarts the service. Reload the page and look for **From prompt** and the clickable action timeline. For a foreground session, stop the old process and launch the new checkout with the original arguments.

## Direct more than one scene

V2 accepts up to 6,000 characters and 10 action beats within 16 seconds. Treat the action timeline as the list of instructions the renderer understood. Short clauses work best. A new scene after `→`, `cut to`, `transitioning into` or `အခန်းပြောင်း` gets its own cast and props. The scene label in the timeline shows where the action takes place.

Try **Village** to see two movers carrying a carton and a chair, a side-eye and a reaction. Try this example to add a separate bank scene.

> In a village young men carry boxes and furniture while chanting “Here we go!” A woman gives them a side-eye. → In a bank a customer checks her balance.

Quoted text is treated as a caption. An ATM appears only if you request one or deliberately select its preset. Use the **Edit captions** fields to change individual lines without rewriting the directions.

## Make a clip

1. Write one action per clause. Use commas, periods, “then”, “ပြီး” or new lines. The order sets the timeline. Include a location or choose one of 11 backgrounds.
2. Combine an employee, a technician and **one** supported prop or companion per scene. For example, try “In the park a robot runs right, dances, shrinks and vanishes.” Open **How it works** for the vocabulary. Try “twice”, “slowly”, “left” or “high” with a jump.
3. Review the timeline. Click a beat to inspect it. It shows up to 10 recognized actions. Unsupported wording can be missed or misinterpreted. No matching action leaves playback disabled. To subtitle dialogue, put each line on its own line with a speaker label, e.g. `Employee: Is the printer working?` and `IT: It is now!` Two or three plain lines without actions also become dialogue.
4. Add captions per beat and preview with **Create video**. A preset uses the original three caption fields. Editing the prompt returns to **From prompt**.
5. Select **Download video** and keep the tab visible for 16 seconds. The browser saves a 720 × 1280 MP4 or WebM, depending on codec support.

The soundtrack includes instrumental music and sound effects. Dialogue appears as captions. The server serves static files, and the browser handles prompts and exports.

## Source

| File | Purpose |
| --- | --- |
| [web/stories.js](web/stories.js) | Bilingual prompts, routines and background selection |
| [web/director.js](web/director.js) | Action parsing, timing and pose calculation |
| [web/film.js](web/film.js) | 3D renderer, camera, characters, animation and captions |
| [web/app.js](web/app.js) | Playback, audio mixing and recording |
| [web/index.html](web/index.html) | Editor and responsive layout |
| [server.py](server.py) | Local Python server and health endpoint |
| [build_offline.py](build_offline.py) | Rebuild the self-contained HTML from the web assets |

The server reads assets at startup. Restart it after editing the files in `web/`. Rebuild the portable edition with `python3 build_offline.py`. On Windows use `py -3 build_offline.py`.

To check the package, run `python3 server.py --check`. With Node.js 18 or later, run `node tests/director.cjs` to check both builds, timeline order, scene changes, captions and rendered pixels. Node is only used for development tests. While the local server is running, [the health endpoint](http://localhost:8787/healthz) should return `Gag Studio OK`.

Bundled font licenses are included for [DM Sans](web/OFL-DM.txt) and [Noto Sans Myanmar](web/OFL.txt).
