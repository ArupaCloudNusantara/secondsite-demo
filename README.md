# 1. Document Overview
This document outlines the procedure to demonstrate SecondSite alongside a live client-side monitoring application.
## Objective
To prove SecondSite’s ability to recover a web application by showing a live web monitoring dashboard responds immediately when a server is compromised or recovered.

# 2. Infrastructure Setup & Architecture
The demo environment consists of an isolated Linux (Ubuntu 24.04) Virtual Machine running on a VMware vSphere environment protected by SecondSite.
Directory & Component Layout
```
demo/                        [Target Demo Directory (~/demo)]
├── node_modules/            (App dependencies)
├── public/
│   └── index.html           (Frontend live dashboard)
├── package.json             (Project manifest)
├── package-lock.json        (Version locks)
└── server.js                (Backend system process engine)
```

# 3. Step-by-Step Implementation
## Phase A: Node.js and NPM Environment Setup
To ensure a reliable environment with the latest stable long-term support (LTS) versions of Node.js and NPM, use NodeSource to inject the official upstream repository directly into Ubuntu's package manager.
Update system dependencies and install prerequisites:
```
sudo apt update && sudo apt install -y curl
```

Download and execute the official NodeSource repository script for Node.js 24.x LTS:
```
curl -fsSL https://nodesource.com | sudo -E bash -
```

Install Node.js (this automatically bundles the latest production-stable version of NPM):
```
sudo apt install -y nodejs
```

Verify that the runtime environment and package managers are correctly installed:
```
node -v
npm -v
```

## Phase B: Deploying the Web Monitor Application
Navigate to your user home directory and prepare the workspace structure:
```
cd ~ && mkdir -p live-clock-app/public && cd live-clock-app
```

Initialize Node Package Manager and install the Express web framework package:
```
npm init -y && npm install express
```

Populate the Backend Script (server.js) or copy from this repository:
```
const express = require('express');
const app = express();
const PORT = 3000;
app.use(express.static('public'));
app.get('/api/time', (req, res) => {
    res.json({ time: new Date().toLocaleTimeString() });
});
app.listen(PORT, () => console.log(`Server listening on port ${PORT}`));
```

Populate the Frontend Monitor Page (public/index.html) or copy from this repository:
```
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8"><title>Zerto Demo Monitor</title>
    <style>
        body { font-family: Arial; display: flex; justify-content: center; align-items: center; height: 100vh; background-color: #f4f6f9; transition: background-color 0.5s; }
        .container { text-align: center; padding: 40px; background: white; border-radius: 12px; box-shadow: 0 4px 15px rgba(0,0,0,0.1); }
        #status { font-size: 1.2rem; font-weight: bold; color: #2ecc71; }
        #clock { font-size: 3.5rem; font-family: monospace; color: #2c3e50; margin: 20px 0; }
        .down { background-color: #fce4e4 !important; }
        .down #status { color: #e74c3c; }
        .down #clock { color: #c0392b; }
    </style>
</head>
<body>
    <div class="container">
        <div id="status">● SERVER ONLINE</div>
        <div>Server System Clock:</div>
        <div id="clock">Connecting...</div>
    </div>
    <script>
        async function check() {
            try {
                const r = await fetch('/api/time?t=' + Date.now(), { cache: 'no-store' });
                if (!r.ok) throw new Error();
                const d = await r.json();
                document.getElementById('clock').textContent = d.time;
                document.getElementById('status').textContent = "● SERVER ONLINE";
                document.body.classList.remove('down');
            } catch {
                document.getElementById('clock').textContent = "ERROR: CONNECTION LOST";
                document.getElementById('status').textContent = "● SERVER OFFLINE";
                document.body.classList.add('down');
            }
        }
        setInterval(check, 1000);
    </script>
</body>
</html>
```

## Phase C: Hardening the Service in Systemd
Open a new system process service profile file:
```
sudo nano /etc/systemd/system/demo.service
```

Paste the following configuration, ensuring you update the paths and user context to your environment constraints:
```
[Unit]
Description=Live Server Clock Monitor Web Application
After=network.target

[Service]
User=root
WorkingDirectory=/root/live-clock-app
ExecStart=/usr/bin/node server.js
Restart=always
RestartSec=3

[Install]
WantedBy=multi-user.target
```

Load the daemon configuration, register the profile, and boot the application:
```
sudo systemctl daemon-reload
sudo systemctl enable live-clock.service
sudo systemctl start live-clock.service
```

# 4. Execution Plan: How to Run the Demo
Follow these chronological steps to deliver a successful demo presentation:

## Step 1: Establish the Baseline (Normal Operations)
Action: Open your browser and go to http://<VM_IP_ADDRESS>:3000.
Talking Point: “As you can see, our production server is live. The client web page continuously streams the server's hardware clock over a persistent API poll loop once per second.”

## Step 2: Simulate an Outage: Kill the clock application to simulate ransomware destroying the server infrastructure:
```
sudo systemctl stop demo.service
```
Talking Point: “Now the core web service goes down. Notice how the user dashboard instantly turns red, signaling an active outage.”

## Step 3: Perform the Safe Recovery Live Test
Action: Select the protected VPG -> Click Failover -> Choose Test -> Select the latest Clean Checkpoint -> Execute.
Result: Zerto spins up a perfect replica in a sandbox environment. Point your demo browser to the recovery network IP, and watch the dashboard turn green again with zero data loss.
