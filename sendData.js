/**
 * VLTS TCP Sender (Hardcoded Data)
 * Direct TCP → vlts.bihar.gov.in:9999
 */

const net = require("net");

// ================== CONFIG ==================
const TCP_HOST = "vlts.bihar.gov.in";
const TCP_PORT = 9999;

// ===== HARDCODED DATA =====
const IMEI = "860141073339666";
const VEHICLE_NO = "BR28GB5861";
const LATITUDE = "024.070519";   // padded as per VLTS format
const LAT_DIR = "N";
const LONGITUDE = "085.440731";  // padded
const LON_DIR = "E";

// Date & Time (hardcoded as per your log)
const DATE = "13012026";   // DDMMYYYY
const TIME = "105022";     // HHMMSS
// ==========================

// Build VLTS packet
const VLTS_PACKET = `$PVT,WTEX,1.0NTC,NR,01,L,${IMEI},${VEHICLE_NO},1,${DATE},${TIME},${LATITUDE},${LAT_DIR},${LONGITUDE},${LON_DIR},000.0,210.92,25,0069.43,19.00,0.60,airtel,1,1,25.4,3.8,0,C,25,405,52,0736,bbd9,beb7,0736,19,db74,0736,18,57d,0736,18,c450,03ce,18,0010,00,007508,E3E4*\r\n`;

const client = new net.Socket();

// Set socket options
client.setKeepAlive(true, 60000);
client.setTimeout(30000); // 30 second timeout (increased)

console.log("Connecting to VLTS server...");
console.log(`Target: ${TCP_HOST}:${TCP_PORT}`);

client.connect(TCP_PORT, TCP_HOST, () => {
    console.log("✅ Connected to VLTS server");
    console.log("➡️ Sending VLTS packet:");
    console.log(VLTS_PACKET);
    console.log(`Packet length: ${VLTS_PACKET.length} bytes`);
    console.log(`Packet (hex): ${Buffer.from(VLTS_PACKET).toString('hex')}\n`);

    client.write(VLTS_PACKET, () => {
        console.log("✅ Data sent successfully");
        console.log("⏳ Waiting 5 seconds for response...");
        
        // Wait 5 seconds for response, then close gracefully
        setTimeout(() => {
            console.log("⏱️ No response received, closing connection");
            client.end();
        }, 5000);
    });
});

// Server response (if any)
client.on("data", (data) => {
    console.log("⬅️ Server response:");
    console.log(data.toString());
});

// Timeout handling
client.on("timeout", () => {
    console.log("⏱️ Socket timeout after 30s - server may not send acknowledgment");
    console.log("   → This is normal for some TCP servers that don't respond");
    client.end();
});

// Error handling
client.on("error", (err) => {
    console.error("❌ TCP Error:", err.message);
    if (err.code === 'ECONNRESET') {
        console.error("   → Server closed the connection unexpectedly");
        console.error("   → This might mean: wrong data format, authentication required, or server rejection");
    } else if (err.code === 'ETIMEDOUT') {
        console.error("   → Connection timeout - server not reachable");
    } else if (err.code === 'ECONNREFUSED') {
        console.error("   → Connection refused - server not accepting connections");
    }
});

// Close event
client.on("close", (hadError) => {
    if (hadError) {
        console.log("🔌 Connection closed with error");
    } else {
        console.log("🔌 Connection closed normally");
    }
});