# TCP Connection WebSocket Proxy

This system allows you to send data from a web browser to a TCP server using a WebSocket proxy.

## What's Included

1. **tcp_connection.html** - Web interface with UI matching your design
2. **websocket-tcp-proxy.js** - Node.js proxy server that bridges WebSocket to TCP
3. **package.json** - Node.js dependencies

## How It Works

```
Browser (HTML) → WebSocket → Proxy Server → TCP → 139.59.13.130:5023
```

## Setup Instructions

### Step 1: Install Node.js
If you don't have Node.js installed:
- Download from: https://nodejs.org/
- Install the LTS (Long Term Support) version
- Verify installation: Open terminal/command prompt and type `node --version`

### Step 2: Install Dependencies
Open terminal/command prompt in the folder with these files and run:
```bash
npm install
```

This will install the required 'ws' (WebSocket) package.

### Step 3: Start the Proxy Server
Run the following command:
```bash
node websocket-tcp-proxy.js
```

You should see:
```
WebSocket server started on port 8080
Proxying to TCP server: 139.59.13.130:5023
Waiting for connections...
```

**Keep this terminal window open!** The server must be running for the HTML page to work.

### Step 4: Open the HTML Page
- Open `tcp_connection.html` in your web browser (Chrome, Firefox, Edge, etc.)
- The page will automatically try to connect to the proxy server

## Usage

1. **Fill in the fields:**
   - IMEI (default: 860560062300753)
   - Vehicle Number (default: UP65LT7776)
   - Latitude and Longitude

2. **Get Current Location (optional):**
   - Click "Get Current Location" to auto-fill your GPS coordinates
   - Browser will ask for location permission

3. **Send Data:**
   - Click "Connect" button
   - The page connects through the proxy to the TCP server
   - Data is sent in the required format
   - Status messages show connection progress

4. **Stop Service:**
   - Click "Stop Service" to close the connection

## Data Format

The system sends data in this format:
```
$PVT,WTEX,1.0NTC,NR,01,L,{IMEI},{VehicleNumber},1,{Date},{Time},{Lat},N,{Lon},E,000.0,210.92,25,0069.43,19.00,0.60,airtel,1,1,25.4,3.8,0,C,25,405,52,0736,bbd9,beb7,0736,19,db74,0736,18,57d,0736,18,c450,03ce,18,0010,00,007508,E3E4*
```

## Troubleshooting

### "Connection error! Make sure the proxy server is running"
- Make sure you ran `node websocket-tcp-proxy.js` 
- Check that the terminal window is still open
- Verify the server shows "WebSocket server started on port 8080"

### "npm: command not found"
- Node.js is not installed or not in your PATH
- Install Node.js from https://nodejs.org/
- Restart your terminal after installation

### TCP connection fails
- Check your internet connection
- Verify the TCP server (139.59.13.130:5023) is accessible
- Check if any firewall is blocking the connection

### Location permission denied
- Browser settings may block location access
- Click the lock/info icon in the address bar
- Allow location permission for this page

## Port Information

- **WebSocket Proxy:** localhost:8080 (your computer)
- **TCP Server:** 139.59.13.130:5023 (remote server)

## For Windows Users

Run commands in Command Prompt or PowerShell:
```cmd
cd path\to\your\files
npm install
node websocket-tcp-proxy.js
```

## For Mac/Linux Users

Run commands in Terminal:
```bash
cd /path/to/your/files
npm install
node websocket-tcp-proxy.js
```

## Security Note

This proxy runs on your local computer (localhost). It's not exposed to the internet, making it safe for development and testing.

## Support

Check the browser console (F12) and terminal window for detailed logs and error messages.
