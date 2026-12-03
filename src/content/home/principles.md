---
order: 1
title: "Principles"
---

## Key exchange {urgent}

Enable `X25519MLKEM768` on TLS 1.3 and `mlkem768x25519-sha256` on SSH so recorded traffic cannot be decrypted later.

## Tokens & signatures {warn}

Switch internal `RS256`/`ES256` JWTs to 256-bit `HS256` HMAC. Add dual `Ed25519 + ML-DSA-65` signatures to software updaters. Inventory certificates and SSH keys and automate their renewal.

## Symmetric & hashes {safe}

`AES-256`, `ChaCha20`, and `SHA-256` are not vulnerable to Shor's algorithm. Disks and database volumes do not need re-encryption, unless their keys were wrapped under RSA or elliptic curves.
