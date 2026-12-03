---
order: 5
tag: "Unbroken"
tone: "safe"
title: "Symmetric & Hash"
sub: "AES-256 · SHA-256 · HMAC"
kicker: "AES-256, ChaCha20, SHA-256 & HMAC"
headline: "256-bit symmetric ciphers and hashes remain intact"
---

Shor's algorithm breaks RSA and elliptic curves by exploiting the periodic algebraic structure of the underlying group. Symmetric ciphers (`AES-256-GCM`) and cryptographic hashes (`SHA-256`, `HMAC-SHA256`) have no such structure to exploit.

## Grover's Bound :: 2^256 → 2^128 Serial Steps {safe}

Unstructured quantum search achieves at most a quadratic speedup and requires `2^128` strictly sequential quantum evaluations, which is far beyond any machine anyone knows how to build.

## Hashes & HMAC :: SHA-256 and HMAC {safe}

Quantum collision search is bottlenecked by massive quantum memory (QRAM) and serial depth. NIST's transition guidance keeps SHA-2 and HMAC and plans no post-quantum replacement for them.

## Engineering Call :: No storage re-encryption needed {safe}

AES-256 databases, S3 buckets, and disk volumes do not need re-encryption, provided their keys were never wrapped or transported under RSA or elliptic curves. Focus migration work on asymmetric key exchange and signatures.
