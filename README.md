# Secure Middleware Service

A robust Node.js/Express service responsible for handling secure inquiries. It features PII sanitization, AES-256 encryption, and a Circuit Breaker pattern for external AI service calls.

## 🎥 Demo Video (Local Run)

**[Watch the Local Execution Demo](https://drive.google.com/file/d/1z1bOFlWUkyvRE4rSQnezoFpe6VAm5NfX/view?usp=sharing)**

*This video demonstrates the local repository running successfully as per the requirements.*

## Features

-   **Robust Sanitization**: Automatically strips Emails, Credit Card numbers, and SSNs.
-   **Security**: Encrypts original messages using AES-256-CBC for audit logs.
-   **Circuit Breaker**: Detects failures in the external AI service and "fails fast" after 3 consecutive errors.
-   **Dockerized**: Ready to deploy with `docker compose`.

## Quick Start

1.  **Run with Docker**:
    ```bash
    docker compose up --build
    ```
2.  The API will be available at `http://localhost:3000/secure-inquiry`.

## Verification

To run the automated verification suite:

```bash
node scripts/verify_app.js
```
