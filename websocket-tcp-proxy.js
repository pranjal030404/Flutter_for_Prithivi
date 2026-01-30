const WebSocket = require('ws');
const net = require('net');
const fs = require('fs');
const path = require('path');

// Configuration
const WS_PORT = 8080;  // WebSocket server port (browser connects here)
const TCP_HOST = '139.59.13.130';  // Your TCP server
const TCP_PORT = 5024;  // Your TCP server port
const LOG_FILE = path.join(__dirname, 'sent_data.log');  // File to save sent data

// Create log file if it doesn't exist
if (!fs.existsSync(LOG_FILE)) {
    fs.writeFileSync(LOG_FILE, '=== Data Log Started ===\n', 'utf8');
}

// Create WebSocket server
const wss = new WebSocket.Server({ 
    port: WS_PORT,
    host: '0.0.0.0'  // Listen on all network interfaces
});

console.log(`WebSocket server started on port ${WS_PORT}`);
console.log(`Proxying to TCP server: ${TCP_HOST}:${TCP_PORT}`);
console.log('Waiting for connections...\n');

wss.on('connection', (ws) => {
    console.log('New WebSocket client connected');
    
    // Create TCP connection
    const tcpClient = new net.Socket();
    let isConnected = false;

    // Connect to TCP server
    tcpClient.connect(TCP_PORT, TCP_HOST, () => {
        console.log(`Connected to TCP server ${TCP_HOST}:${TCP_PORT}`);
        isConnected = true;
        ws.send(JSON.stringify({ 
            type: 'status', 
            message: 'Connected to TCP server' 
        }));
    });

    // Handle data from TCP server
    tcpClient.on('data', (data) => {
        console.log('Received from TCP server:', data.toString());
        ws.send(JSON.stringify({ 
            type: 'response', 
            data: data.toString() 
        }));
    });

    // Handle TCP errors
    tcpClient.on('error', (err) => {
        console.error('TCP error:', err.message);
        ws.send(JSON.stringify({ 
            type: 'error', 
            message: `TCP Error: ${err.message}` 
        }));
    });

    // Handle TCP connection close
    tcpClient.on('close', () => {
        console.log('TCP connection closed');
        isConnected = false;
        if (ws.readyState === WebSocket.OPEN) {
            ws.send(JSON.stringify({ 
                type: 'status', 
                message: 'TCP connection closed' 
            }));
        }
    });

    // Handle data from WebSocket (browser)
    ws.on('message', (message) => {
        try {
            const data = message.toString();
            console.log('Received from browser:', data);
            
            // Write data to file with timestamp
            const timestamp = new Date().toISOString();
            const logEntry = `[${timestamp}] ${data}\n`;
            fs.appendFileSync(LOG_FILE, logEntry, 'utf8');
            console.log('Data written to file:', LOG_FILE);
            
            if (isConnected) {
                // Send to TCP server
                tcpClient.write(data);
                console.log('Sent to TCP server');
            } else {
                ws.send(JSON.stringify({ 
                    type: 'error', 
                    message: 'Not connected to TCP server' 
                }));
            }
        } catch (err) {
            console.error('Error processing message:', err);
            ws.send(JSON.stringify({ 
                type: 'error', 
                message: err.message 
            }));
        }
    });

    // Handle WebSocket close
    ws.on('close', () => {
        console.log('WebSocket client disconnected');
        if (tcpClient) {
            tcpClient.destroy();
        }
    });

    // Handle WebSocket errors
    ws.on('error', (err) => {
        console.error('WebSocket error:', err);
    });
});

// Handle server errors
wss.on('error', (err) => {
    console.error('WebSocket server error:', err);
});

console.log('='.repeat(50));
console.log('Server is ready!');
console.log(`Open your HTML page and it will connect to ws://localhost:${WS_PORT}`);
console.log('='.repeat(50));
