/**
 * Encryption Helper
 * Uses AES-256-CBC
 */
const crypto = require('crypto');

// In production, these should be environment variables.
// For this standalone task, we'll generate or default them if missing.
const ALGORITHM = 'aes-256-cbc';
const ENCODING = 'hex';
const IV_LENGTH = 16;
const KEY_LENGTH = 32; // 32 bytes for aes-256

// Use a fixed key for demo purposes so we can restart server and still decrypt if needed,
// or use process.env.ENCRYPTION_KEY.
// We'll derive a key or use a hardcoded one for this exercise if not in env.
const SECRET_KEY = process.env.ENCRYPTION_KEY
    ? Buffer.from(process.env.ENCRYPTION_KEY, 'hex')
    : crypto.createHash('sha256').update('ChangeTheWorldWithSecureCode').digest(); // 32 bytes

function encrypt(text) {
    const iv = crypto.randomBytes(IV_LENGTH);
    const cipher = crypto.createCipheriv(ALGORITHM, SECRET_KEY, iv);
    let encrypted = cipher.update(text, 'utf8', ENCODING);
    encrypted += cipher.final(ENCODING);
    return `${iv.toString(ENCODING)}:${encrypted}`;
}

function decrypt(text) {
    const parts = text.split(':');
    if (parts.length !== 2) throw new Error('Invalid encrypted text format');

    const iv = Buffer.from(parts[0], ENCODING);
    const encryptedText = parts[1];

    const decipher = crypto.createDecipheriv(ALGORITHM, SECRET_KEY, iv);
    let decrypted = decipher.update(encryptedText, ENCODING, 'utf8');
    decrypted += decipher.final('utf8');
    return decrypted;
}

module.exports = { encrypt, decrypt };
