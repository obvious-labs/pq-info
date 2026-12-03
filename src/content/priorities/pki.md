---
order: 9
title: "Certificates, SSH Keys & Internal mTLS"
pri: "P3"
tone: "warn"
role: "Security"
meta: "Security · PKI"
delta: "Short-lived ACME · Internal `ML-DSA-65` mTLS · PQ-ready automation"
link: { href: "/systems/#pki", label: "PKI blueprint →" }
---

Certificates and SSH host and user keys are RSA or elliptic-curve signatures, and public replacements are only now arriving. Ranked last because it finishes last, not because it can wait: automate short-lived certificates with a fresh key per renewal, issue `ML-DSA-65` internally where your stack supports it, add hybrid SSH keys on OpenSSH 10.6+, and be ready for post-quantum public certificates in 2027.
