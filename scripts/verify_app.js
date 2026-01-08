const http = require('http');
const fs = require('fs');
const path = require('path');
const { decrypt } = require('../src/encryption');

// Helper for POST request
function postState(data) {
    return new Promise((resolve, reject) => {
        const json = JSON.stringify(data);
        const req = http.request({
            hostname: 'localhost',
            port: 3000,
            path: '/secure-inquiry',
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Content-Length': json.length
            }
        }, (res) => {
            let body = '';
            res.on('data', chunk => body += chunk);
            res.on('end', () => {
                try {
                    resolve({ status: res.statusCode, body: JSON.parse(body) });
                } catch (e) {
                    resolve({ status: res.statusCode, body });
                }
            });
        });
        req.on('error', reject);
        req.write(json);
        req.end();
    });
}

async function runTests() {
    console.log('--- Starting Verification ---');

    // 1. Test Sanitization
    console.log('\nTest 1: Sanitization & Audit Log');
    const msg1 = "My email is test@example.com and SSN is 123-45-6789";
    const start1 = Date.now();
    const res1 = await postState({ userId: 'user1', message: msg1 });
    const dur1 = Date.now() - start1;

    if (res1.status === 200 && res1.body.redactedVersion.includes('<REDACTED: EMAIL>') && res1.body.redactedVersion.includes('<REDACTED: SSN>')) {
        console.log('PASS: Sanitization response correct.');
    } else {
        console.error('FAIL: Sanitization response incorrect.', res1.body);
    }

    // Check Audit Log
    const logPath = path.join(__dirname, '../audit_logs.json');
    if (fs.existsSync(logPath)) {
        const logs = JSON.parse(fs.readFileSync(logPath, 'utf8'));
        const lastLog = logs[logs.length - 1];

        // Verify Redaction in log
        if (lastLog.redactedMessage.includes('<REDACTED: EMAIL>')) {
            console.log('PASS: Audit Log contains redacted message.');
        } else {
            console.error('FAIL: Audit Log missing redacted message.');
        }

        // Verify Encryption
        try {
            const decrypted = decrypt(lastLog.originalMessageEncrypted);
            if (decrypted === msg1) {
                console.log('PASS: Audit Log encryption verified (decrypted matches original).');
            } else {
                console.error('FAIL: Audit Log decryption mismatch.');
            }
        } catch (e) {
            console.error('FAIL: Decryption error:', e.message);
        }

    } else {
        console.error('FAIL: Audit log file not found.');
    }


    // 2. Test Circuit Breaker
    console.log('\nTest 2: Circuit Breaker Logic');
    // Trigger 3 failures
    console.log('Triggering 3 failures...');
    for (let i = 0; i < 3; i++) {
        try {
            await postState({ userId: 'user1', message: 'FAIL_AI' });
            process.stdout.write('.');
        } catch (e) { }
    }
    console.log(' Done.');

    // 4th request - SHOULD Fail Fast (Service Busy) without waiting 2s
    const start2 = Date.now();
    const res2 = await postState({ userId: 'user1', message: 'Should fail fast' });
    const dur2 = Date.now() - start2;

    if (res2.status === 503 && res2.body.error === 'Service Busy') {
        console.log(`PASS: Circuit Breaker Active. Status 503 received.`);
        if (dur2 < 500) {
            console.log(`PASS: Fail Fast verified (Duration: ${dur2}ms < 500ms).`);
        } else {
            console.warn(`WARN: Response was 503 but slow (${dur2}ms).`);
        }
    } else {
        console.error('FAIL: Circuit Breaker did not return 503.', res2.status, res2.body);
    }

    console.log('\n--- Verification Complete ---');
}

runTests().catch(console.error);
