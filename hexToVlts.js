/**
 * Hex to VLTS Packet Converter
 * Converts raw hex string to readable VLTS packet format
 */

// ================== USAGE ==================
// node hexToVlts.js
// Or modify the HEX_INPUT below
// ===========================================

const HEX_INPUT = "244e524d2c575445582c312e304e54432c4e522c30312c4c2c3836303134313037333238393331372c555035334554333130382c312c32323031323032362c3135323634332c3032372e3434383536382c4e2c3038322e3135353737302c452c3032362e322c3330352e31382c33312c303038312e31372c312e30302c302e33382c61697274656c2c312c312c32372e372c332e392c302c432c32352c3430352c35342c313063352c313235642c313235662c313063352c32302c313235652c313063352c31382c313866372c313063352c31342c616363342c313063352c31332c303031302c30302c32303830302c302e302c3033393436352c333034352e3731362c2d2c312e302c302c302c32475f315f373257475f575f315f305f315f34322c36424141363537342a";

/**
 * Convert hex string to VLTS packet
 * @param {string} hexString - Raw hex string (without spaces or 0x prefix)
 * @returns {object} Parsed packet information
 */
function hexToVltsPacket(hexString) {
    try {
        // Remove any spaces, newlines, or 0x prefixes
        const cleanHex = hexString.replace(/\s+|0x/g, '');
        
        // Validate hex string
        if (!/^[0-9a-fA-F]+$/.test(cleanHex)) {
            throw new Error("Invalid hex string - contains non-hex characters");
        }

        // Convert hex to buffer
        const buffer = Buffer.from(cleanHex, 'hex');
        
        // Convert buffer to ASCII string
        const packet = buffer.toString('ascii');
        
        // Parse VLTS packet fields
        const fields = packet.replace(/[\r\n]/g, '').split(',');
        
        const parsed = {
            raw: packet,
            hex: cleanHex,
            length: buffer.length,
            fields: {
                header: fields[0] || '',              // $PVT
                vendor: fields[1] || '',              // WTEX
                version: fields[2] || '',             // 1.0NTC
                mode: fields[3] || '',                // NR
                packetId: fields[4] || '',            // 01
                loginStatus: fields[5] || '',         // L
                imei: fields[6] || '',                // 860141073339666
                vehicleNo: fields[7] || '',           // BR28GB5861
                gpsFixed: fields[8] || '',            // 1
                date: fields[9] || '',                // 13012026 (DDMMYYYY)
                time: fields[10] || '',               // 105022 (HHMMSS)
                latitude: fields[11] || '',           // 024.070519
                latDirection: fields[12] || '',       // N
                longitude: fields[13] || '',          // 085.440731
                lonDirection: fields[14] || '',       // E
                speed: fields[15] || '',              // 000.0
                heading: fields[16] || '',            // 210.92
                satellites: fields[17] || '',         // 25
                altitude: fields[18] || '',           // 0069.43
                pdop: fields[19] || '',               // 19.00
                hdop: fields[20] || '',               // 0.60
                operator: fields[21] || '',           // airtel
                ignition: fields[22] || '',           // 1
                mainPower: fields[23] || '',          // 1
                mainVoltage: fields[24] || '',        // 25.4
                backupVoltage: fields[25] || '',      // 3.8
                digitalInputs: fields[26] || '',      // 0
                emergencyStatus: fields[27] || '',    // C
                gsmSignal: fields[28] || '',          // 25
                mcc: fields[29] || '',                // 405 (India)
                mnc: fields[30] || '',                // 52
                lac1: fields[31] || '',               // 0736
                cellId1: fields[32] || '',            // bbd9
                cellId2: fields[33] || '',            // beb7
                lac2: fields[34] || '',               // 0736
                signalStrength2: fields[35] || '',    // 19
                cellId3: fields[36] || '',            // db74
                lac3: fields[37] || '',               // 0736
                signalStrength3: fields[38] || '',    // 18
                cellId4: fields[39] || '',            // 57d
                lac4: fields[40] || '',               // 0736
                signalStrength4: fields[41] || '',    // 18
                cellId5: fields[42] || '',            // c450
                lac5: fields[43] || '',               // 03ce
                signalStrength5: fields[44] || '',    // 18
                additionalData: fields[45] || '',     // 0010
                reserved: fields[46] || '',           // 00
                odometer: fields[47] || '',           // 007508
                checksum: fields[48] || ''            // E3E4*
            }
        };

        return parsed;
        
    } catch (error) {
        throw new Error(`Conversion failed: ${error.message}`);
    }
}

/**
 * Format parsed packet for display
 */
function displayPacket(parsed) {
    console.log("═".repeat(80));
    console.log("🔄 HEX TO VLTS PACKET CONVERTER");
    console.log("═".repeat(80));
    
    console.log("\n📦 RAW VLTS PACKET:");
    console.log(parsed.raw);
    
    console.log("\n📊 PACKET INFO:");
    console.log(`   Length: ${parsed.length} bytes`);
    console.log(`   Hex: ${parsed.hex}`);
    
    console.log("\n📍 PARSED FIELDS:");
    console.log("─".repeat(80));
    
    const f = parsed.fields;
    
    console.log(`   Header:          ${f.header}`);
    console.log(`   Vendor:          ${f.vendor}`);
    console.log(`   Version:         ${f.version}`);
    console.log(`   Mode:            ${f.mode}`);
    console.log(`   Packet ID:       ${f.packetId}`);
    console.log(`   Login Status:    ${f.loginStatus}`);
    
    console.log("\n🔐 DEVICE INFO:");
    console.log(`   IMEI:            ${f.imei}`);
    console.log(`   Vehicle Number:  ${f.vehicleNo}`);
    
    console.log("\n🕒 DATE & TIME:");
    const dateStr = f.date ? `${f.date.substring(0,2)}/${f.date.substring(2,4)}/${f.date.substring(4)}` : '';
    const timeStr = f.time ? `${f.time.substring(0,2)}:${f.time.substring(2,4)}:${f.time.substring(4)}` : '';
    console.log(`   Date:            ${dateStr} (${f.date})`);
    console.log(`   Time:            ${timeStr} (${f.time})`);
    
    console.log("\n📡 GPS DATA:");
    console.log(`   GPS Fixed:       ${f.gpsFixed}`);
    console.log(`   Latitude:        ${f.latitude}${f.latDirection}`);
    console.log(`   Longitude:       ${f.longitude}${f.lonDirection}`);
    console.log(`   Speed:           ${f.speed} km/h`);
    console.log(`   Heading:         ${f.heading}°`);
    console.log(`   Satellites:      ${f.satellites}`);
    console.log(`   Altitude:        ${f.altitude} m`);
    console.log(`   PDOP:            ${f.pdop}`);
    console.log(`   HDOP:            ${f.hdop}`);
    
    console.log("\n🔋 POWER & STATUS:");
    console.log(`   Ignition:        ${f.ignition === '1' ? 'ON' : 'OFF'}`);
    console.log(`   Main Power:      ${f.mainPower === '1' ? 'ON' : 'OFF'}`);
    console.log(`   Main Voltage:    ${f.mainVoltage}V`);
    console.log(`   Backup Voltage:  ${f.backupVoltage}V`);
    console.log(`   Digital Inputs:  ${f.digitalInputs}`);
    console.log(`   Emergency:       ${f.emergencyStatus}`);
    
    console.log("\n📶 GSM INFO:");
    console.log(`   Operator:        ${f.operator}`);
    console.log(`   Signal:          ${f.gsmSignal}/31`);
    console.log(`   MCC:             ${f.mcc}`);
    console.log(`   MNC:             ${f.mnc}`);
    
    console.log("\n📡 CELL TOWER DATA:");
    console.log(`   Cell 1: LAC=${f.lac1}, ID=${f.cellId1}`);
    console.log(`   Cell 2: LAC=${f.lac2}, ID=${f.cellId2}, Signal=${f.signalStrength2}`);
    console.log(`   Cell 3: LAC=${f.lac3}, ID=${f.cellId3}, Signal=${f.signalStrength3}`);
    console.log(`   Cell 4: LAC=${f.lac4}, ID=${f.cellId4}, Signal=${f.signalStrength4}`);
    console.log(`   Cell 5: LAC=${f.lac5}, ID=${f.cellId5}, Signal=${f.signalStrength5}`);
    
    console.log("\n📈 OTHER:");
    console.log(`   Odometer:        ${f.odometer} (${parseInt(f.odometer, 16) || f.odometer})`);
    console.log(`   Checksum:        ${f.checksum}`);
    
    console.log("\n" + "═".repeat(80));
}

// ================== MAIN EXECUTION ==================
if (require.main === module) {
    try {
        console.log("Starting hex to VLTS conversion...\n");
        
        // Convert hex to packet
        const result = hexToVltsPacket(HEX_INPUT);
        
        // Display formatted output
        displayPacket(result);
        
        console.log("\n✅ Conversion completed successfully!");
        
    } catch (error) {
        console.error("\n❌ Error:", error.message);
        process.exit(1);
    }
}

// Export for use as module
module.exports = { hexToVltsPacket, displayPacket };
