---
order: 9
title: "Australia"
who: "Australian Signals Directorate, Information Security Manual"
sourced: "primary"
source: { label: "ASD guidelines for cryptography", href: "https://www.cyber.gov.au/ism/latest/guidelines-for-cryptography" }
---

The earliest hard stop of any major government, and stricter on parameters than this guide's defaults. ASD approves `ML-KEM-768` and `ML-DSA-65` only until 2030 and prefers `ML-KEM-1024` and `ML-DSA-87`. It does not recommend hybrid schemes, and does not prohibit them.

## Beyond 2030

RSA, Diffie-Hellman, ECDH and ECDSA are no longer approved. Nor are `ML-KEM-768`, `ML-DSA-65`, AES-128, AES-192, SHA-256 and HMAC-SHA256, which ASD retires for interoperability reasons.

## By 2030

New cryptographic equipment, applications and libraries support `ML-KEM-1024`, `ML-DSA-87`, SHA-384, SHA-512 and AES-256.
