/**
 * TCP API Server
 * HTTP API that forwards data to TCP server
 */

const express = require('express');
const net = require('net');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const API_PORT = 3000;

// TCP Server Config
const TCP_HOST = "vlts.bihar.gov.in";
const TCP_PORT = 9999;

// Log file path
const LOG_FILE = path.join(__dirname, 'data_log.txt');

// Middleware
app.use(cors()); // Allow requests from HTML
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static HTML file
app.use(express.static(__dirname));

// Health check endpoint
app.get('/', (req, res) => {
    res.json({ 
        status: 'online', 
        message: 'TCP API Server is running',
        tcpTarget: `${TCP_HOST}:${TCP_PORT}`
    });
});

// Send data to TCP server
app.post('/send', (req, res) => {
    const { imei, vehicleNumber, latitude, longitude, date, time } = req.body;

    // Validate inputs
    if (!imei || !vehicleNumber || !latitude || !longitude) {
        return res.status(400).json({ 
            success: false, 
            error: 'Missing required fields: imei, vehicleNumber, latitude, longitude' 
        });
    }

    console.log('📨 Received request:', { imei, vehicleNumber, latitude, longitude, date, time });

    // Get date and time (use provided values or current date/time)
    let dateStr, timeStr;
    
    if (date && time) {
        // Parse provided date (YYYY-MM-DD) and time (HH:MM:SS)
        const [year, month, day] = date.split('-');
        const [hours, minutes, seconds] = time.split(':');
        dateStr = day + month + year;
        timeStr = hours + minutes + seconds;
    } else {
        // Use current date and time
        const now = new Date();
        const day = String(now.getDate()).padStart(2, '0');
        const month = String(now.getMonth() + 1).padStart(2, '0');
        const year = String(now.getFullYear());
        dateStr = day + month + year;
        
        const hours = String(now.getHours()).padStart(2, '0');
        const minutes = String(now.getMinutes()).padStart(2, '0');
        const seconds = String(now.getSeconds()).padStart(2, '0');
        timeStr = hours + minutes + seconds;
    }

    // Format coordinates
    const lat = Math.abs(parseFloat(latitude));
    const lon = Math.abs(parseFloat(longitude));
    const latFormatted = lat.toFixed(6).padStart(9, '0');
    const lonFormatted = lon.toFixed(6).padStart(10, '0');
    const latDir = parseFloat(latitude) >= 0 ? 'N' : 'S';
    const lonDir = parseFloat(longitude) >= 0 ? 'E' : 'W';

    // Build VLTS packet
    const VLTS_PACKET = `$PVT,WTEX,1.0NTC,NR,01,L,${imei},${vehicleNumber},1,${dateStr},${timeStr},${latFormatted},${latDir},${lonFormatted},${lonDir},000.0,210.92,25,0069.43,19.00,0.60,airtel,1,1,25.4,3.8,0,C,25,405,52,0736,bbd9,beb7,0736,19,db74,0736,18,57d,0736,18,c450,03ce,18,0010,00,007508,E3E4*\r\n`;

    console.log('📦 VLTS Packet:', VLTS_PACKET);
    console.log(`📡 Connecting to ${TCP_HOST}:${TCP_PORT}...`);

    // Create TCP client
    const client = new net.Socket();
    client.setKeepAlive(true, 60000);
    client.setTimeout(10000);

    let responseReceived = false;
    let tcpResponse = '';

    client.connect(TCP_PORT, TCP_HOST, () => {
        console.log('✅ Connected to TCP server');
        client.write(VLTS_PACKET);
        console.log('✅ Data sent to TCP server');
    });

    client.on('data', (data) => {
        responseReceived = true;
        tcpResponse = data.toString();
        console.log('⬅️ TCP Response:', tcpResponse);
        client.end();
    });

    client.on('timeout', () => {
        console.log('⏱️ Socket timeout - server may not send acknowledgment');
        if (!responseReceived) {
            // No response is normal for this server
            // Log successful send
            logDataSend(imei, vehicleNumber, latitude, longitude, dateStr, timeStr, VLTS_PACKET, 'success', 'No acknowledgment (normal)');
            
            res.json({ 
                success: true, 
                message: 'Data sent successfully (no server acknowledgment)',
                packet: VLTS_PACKET
            });
        }
        client.destroy();
    });

    client.on('error', (err) => {
        console.error('❌ TCP Error:', err.message);
        
        // Log failed send
        logDataSend(imei, vehicleNumber, latitude, longitude, dateStr, timeStr, VLTS_PACKET, 'error', err.message);
        
        res.status(500).json({ 
            success: false, 
            error: `TCP Error: ${err.message}`,
            code: err.code
        });
    });

    client.on('close', () => {
        console.log('🔌 Connection closed');
        if (responseReceived) {
            // Log successful send with response
            logDataSend(imei, vehicleNumber, latitude, longitude, dateStr, timeStr, VLTS_PACKET, 'success', tcpResponse);
            
            res.json({ 
                success: true, 
                message: 'Data sent and acknowledged',
                response: tcpResponse,
                packet: VLTS_PACKET
            });
        } else if (!res.headersSent) {
            // Connection closed without response (normal for some servers)
            // Log successful send
            logDataSend(imei, vehicleNumber, latitude, longitude, dateStr, timeStr, VLTS_PACKET, 'success', 'Connection closed normally');
            
            res.json({ 
                success: true, 
                message: 'Data sent successfully',
                packet: VLTS_PACKET
            });
        }
    });
});

// Function to log data sends to file
function logDataSend(imei, vehicleNumber, latitude, longitude, date, time, packet, status, message) {
    const timestamp = new Date().toISOString();
    const logEntry = `
================================================================================
Timestamp: ${timestamp}
Status: ${status.toUpperCase()}
IMEI: ${imei}
Vehicle: ${vehicleNumber}
Coordinates: ${latitude}, ${longitude}
Date/Time: ${date} ${time}
Packet: ${packet.trim()}
Message: ${message}
================================================================================

`;

    fs.appendFile(LOG_FILE, logEntry, (err) => {
        if (err) {
            console.error('❌ Error writing to log file:', err);
        } else {
            console.log(`📝 Logged to ${LOG_FILE}`);
        }
    });
}

// Start server
app.listen(API_PORT, () => {
    console.log(`🚀 TCP API Server running on http://localhost:${API_PORT}`);
    console.log(`📡 Forwarding to TCP: ${TCP_HOST}:${TCP_PORT}`);
    console.log(`🌐 Access HTML at: http://localhost:${API_PORT}/tcp_connection.html\n`);
});
