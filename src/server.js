/**
 * Main Server
 */
const express = require('express');
const cors = require('cors');
const { sanitize } = require('./sanitizer');
const { encrypt } = require('./encryption');
const circuitBreaker = require('./circuitBreaker');
const { logAudit } = require('./auditLogger');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Mock AI Service integration
// Simulates an external call
const mockAICall = async (message) => {
    return new Promise((resolve, reject) => {
        // Simulate delay
        setTimeout(() => {
            // Simulation of failure for testing Circuit Breaker
            // If message contains "FAIL_AI", we throw an error
            if (message.includes('FAIL_AI')) {
                return reject(new Error('Mock AI Service Failure'));
            }
            resolve('Generated Answer from AI');
        }, 2000);
    });
};

app.post('/secure-inquiry', async (req, res) => {
    const { userId, message } = req.body;

    if (!userId || !message) {
        return res.status(400).json({ error: 'Missing userId or message' });
    }

    try {
        // Step 1: Sanitization
        const redactedMessage = sanitize(message);

        // Step 2 & 3: Mock AI Call via Circuit Breaker
        // The circuit breaker will throw "Service Busy" immediately if open.
        let aiResponse;
        try {
            aiResponse = await circuitBreaker.execute(() => mockAICall(message));
        } catch (err) {
            if (err.message === 'Service Busy' || err.message === 'Mock AI Service Failure') {
                // If it's a circuit breaker open error OR the actual service failure
                // The prompt says: "If the Mock AI Call fails 3 times... returns 'Service Busy'"
                // If the CB is open, it throws 'Service Busy' instantly.
                // If the call failed (and incremented count), we might still want to return error or fallback?
                // "return a fallback message ('Service Busy')". 
                // So we catch both.
                return res.status(503).json({ error: 'Service Busy', details: err.message });
            }
            throw err; // Unexpected errors
        }

        // Step 4: Audit Log
        // Encrypt original message
        const encryptedMessage = encrypt(message);

        logAudit({
            userId,
            originalMessageEncrypted: encryptedMessage,
            redactedMessage: redactedMessage,
            aiResponse
        });

        // Return Success
        res.json({
            success: true,
            answer: aiResponse,
            redactedVersion: redactedMessage // Returning this for visibility/debug
        });

    } catch (error) {
        console.error('Processing error:', error);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

if (require.main === module) {
    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
}

module.exports = app;
