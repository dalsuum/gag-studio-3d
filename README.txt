GAG STUDIO 3D  /  LOCAL EDITION

Extract the entire archive. Python 3.8+ is the only server requirement.
Read README-MM.txt for Burmese instructions, setup and troubleshooting.

Windows
  Double-click Start-Windows.cmd. Keep the terminal open.
  The default URL is http://localhost:8787/ and the console shows the actual URL.
  Without Python, open Offline.html directly in a browser for standalone use.

Ubuntu
  Run these commands inside the Ubuntu guest, from the extracted GagStudio folder.
  Pick ONE mode. Use Ctrl+C to stop a foreground session.

  bash start-ubuntu.sh                            Local session
  bash start-ubuntu.sh --bind 192.168.252.50       LAN session with example VM IP
  sudo bash install-ubuntu.sh --lan                LAN service, auto-select one private IP
  sudo bash install-ubuntu.sh 192.168.252.50 8787   LAN service, explicit VM IP and port
  sudo bash install-ubuntu.sh                      Loopback service, suitable for SSH forwarding

  Replace the example IP with the VM address. Open the URL printed by the installer.
  The service starts when the Ubuntu guest boots. Repeat installation if its IP changes.
  The app has no login or TLS. Restrict LAN access to trusted devices. No firewall
  rules are added. Use the SSH method in README-MM.txt for laptop localhost access.

Development
  Edit web/index.html, web/app.js, web/director.js, web/film.js or web/stories.js, then restart
  the foreground server. For the installed service, rerun the same installer
  command to deploy the edited files. Offline.html is a separate static snapshot.
  Local fonts and their licenses are under web/. The original score is score.mp3.
  The browser renders and downloads the clip. The server receives no prompts.
