/**
 * Audit Logger
 * Appends logs to a local JSON file.
 * In production, this would go to a DB or ELK stack.
 */

const fs = require('fs');
const path = require('path');

const LOG_FILE = path.join(__dirname, '../audit_logs.json');

function logAudit(record) {
    // Read existing logs or init empty
    let logs = [];
    try {
        if (fs.existsSync(LOG_FILE)) {
            const data = fs.readFileSync(LOG_FILE, 'utf8');
            logs = JSON.parse(data);
        }
    } catch (err) {
        console.error('Error reading audit log:', err);
    }

    // Add new record
    logs.push({
        timestamp: new Date().toISOString(),
        ...record
    });

    // Write back
    try {
        fs.writeFileSync(LOG_FILE, JSON.stringify(logs, null, 2));
    } catch (err) {
        console.error('Error writing audit log:', err);
    }
}

module.exports = { logAudit };
