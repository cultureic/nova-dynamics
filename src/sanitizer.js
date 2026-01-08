/**
 * Sanitizer Module
 * Strips emails, credit cards, and SSNs from text.
 */

const REDACTED_LABEL = '<REDACTED: TYPE>';

const PATTERNS = {
  // Simple email regex
  EMAIL: /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g,
  
  // Credit Card: 13-19 digits, possibly with dashes or spaces
  // We'll look for contiguous chunks of digits that look like a CC
  CREDIT_CARD: /\b(?:\d[ -]*?){13,19}\b/g,
  
  // SSN: 9 digits, can be formatted XXX-XX-XXXX or XXXXXXXXX
  // Avoiding false positives with simple number strings can be tricky, 
  // but per requirements: "Social security Numbers or 9 numeric digits"
  SSN: /\b(?:\d{3}-\d{2}-\d{4}|\d{9})\b/g
};

function sanitize(message) {
  if (!message || typeof message !== 'string') return message;

  let sanitized = message;

  // Order matters slightly to avoid partial matches, though mostly independent here.
  sanitized = sanitized.replace(PATTERNS.EMAIL, '<REDACTED: EMAIL>');
  
  // Replace SSNs
  sanitized = sanitized.replace(PATTERNS.SSN, '<REDACTED: SSN>');

  // Replace Credit Cards. 
  // Note: CC regex is broad (13-19 digits). It might overlap with SSN if not careful,
  // but SSN is strictly 9.
  // We run CC last or check bounds. 
  // The simple regex above matches sequences. 
  // Ideally we use Luhn algorithm for strict CC, but requirement implies robust sanitizer generator.
  // We'll use the regex.
  sanitized = sanitized.replace(PATTERNS.CREDIT_CARD, (match) => {
    // Basic check to ensure it's not already redacted or just a shorter number (regex handles length)
    // If it looks like a CC, redact it.
    // However, we must be careful not to re-redact previously redacted tags if they contain numbers (unlikely given the tag format).
    return '<REDACTED: CREDIT_CARD>';
  });

  return sanitized;
}

module.exports = { sanitize };
