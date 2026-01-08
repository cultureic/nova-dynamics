/**
 * Circuit Breaker for Mock AI Service
 * Twist: If Mock AI fails 3 times in a row, return "Service Busy" instantly.
 */

class CircuitBreaker {
    constructor() {
        this.failureCount = 0;
        this.threshold = 3;
        this.isOpen = false;
        this.resetTimeoutMs = 10000; // Auto-reset after 10 seconds for usability
        this.lastFailureTime = null;
    }

    async execute(asyncFunction) {
        if (this.isOpen) {
            // Check if we should try to reset
            if (Date.now() - this.lastFailureTime > this.resetTimeoutMs) {
                this.reset();
            } else {
                throw new Error('Service Busy');
            }
        }

        try {
            const result = await asyncFunction();
            this.success();
            return result;
        } catch (error) {
            this.recordFailure();
            throw error;
        }
    }

    recordFailure() {
        this.failureCount++;
        this.lastFailureTime = Date.now();
        console.log(`[CircuitBreaker] Failure detected. Count: ${this.failureCount}`);
        if (this.failureCount >= this.threshold) {
            this.trip();
        }
    }

    success() {
        if (this.failureCount > 0) {
            this.failureCount = 0;
            console.log('[CircuitBreaker] Success. Failure count reset.');
        }
        this.isOpen = false;
    }

    trip() {
        this.isOpen = true;
        console.warn('[CircuitBreaker] Circuit TRIPPED. Failsafe active.');
    }

    reset() {
        this.isOpen = false;
        this.failureCount = 0;
        console.log('[CircuitBreaker] Circuit reset to CLOSED state.');
    }
}

module.exports = new CircuitBreaker();
