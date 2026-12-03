---
phase: "c"
order: 1
title: "Replace public-key encryption of backups, secrets and fields"
owner: "Security"
group: "hndl"
core: true
guides: ["systems/secrets", "vectors/pubkey-at-rest", "vectors/rsa"]
---

Find everything encrypted to an RSA or elliptic-curve public key: `RSA-OAEP` key wrapping, PGP, age with X25519 recipients, SOPS, sealed-secrets, JWE `ECDH-ES`. Re-wrap under a symmetric KMS key or a post-quantum recipient (age 1.3+ `age1pq1…`, SOPS 3.12+).

```text
KMS KeySpec = SYMMETRIC_DEFAULT (AES-256-GCM) · no RSA_* or ECC_* wrapping keys
```
