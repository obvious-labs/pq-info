---
order: 5
title: "Backups, Secrets & Fields Encrypted to Public Keys"
pri: "P1"
tone: "warn"
role: "Security"
meta: "Security · Key Wrapping"
delta: "RSA-OAEP · PGP · age X25519 → **symmetric KMS** or `age1pq1…` recipients"
link: { href: "/systems/secrets/", label: "Secrets blueprint →" }
---

Anything encrypted to an RSA or elliptic-curve public key and stored where others can copy it is exposed to record-now, decrypt-later exactly like network traffic. Re-wrap data keys under symmetric KMS keys and rotate the secrets inside old archives.
