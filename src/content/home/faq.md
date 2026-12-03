---
order: 4
title: "Common questions"
---

## Is RSA or elliptic-curve cryptography broken today?

No. Nothing published says RSA or elliptic curves are broken today. On 2 December 2026 the U.S. Office of the National Cyber Director, NSA and CISA said recent discoveries "impact the security of some cryptography currently in use" and do "not present an immediate and widespread threat", and urged organizations to move to the NIST post-quantum standards. No technical details have been published. See [what changed in December 2026](/#december-2026).

## What should I migrate first?

Key exchange. Enable `X25519MLKEM768` on TLS 1.3 and `mlkem768x25519-sha256` on SSH, because traffic recorded today could be decrypted later if the classical algorithms fall. Signatures and certificates come next; they cannot be attacked retroactively, but they take longest to replace. The [checklist](/checklist/) has every change in order.

## What is X25519MLKEM768?

A hybrid key exchange group for TLS 1.3 that combines classical `X25519` with `ML-KEM-768` from NIST FIPS 203 (codepoint `0x11ec`, RFC 10024). The session key depends on both, so an attacker has to break both. Clients that do not offer it negotiate a classical group as before. [Edge & Proxy TLS](/systems/tls/) has the configuration for NGINX, HAProxy and Envoy.

## Do I need to re-encrypt data stored with AES-256?

No. `AES-256`, `ChaCha20` and `SHA-256` are not vulnerable to Shor's algorithm, so disks, database volumes and snapshots stay as they are. The exception is data whose key was wrapped under an RSA or elliptic-curve public key, such as backups and secrets encrypted with age, SOPS or PGP: see [Secrets & Backups](/systems/secrets/).

## Does OpenSSH support post-quantum key exchange?

Yes. OpenSSH added `mlkem768x25519-sha256` in 9.9 and made it the default in 10.0; `sntrup761x25519-sha512@openssh.com` has been available since 8.5. Hardening templates often overwrite `KexAlgorithms` with classical curves, so check what your servers negotiate. See [OpenSSH](/systems/ssh/).

## Can a public website get a post-quantum certificate?

Not yet: no public CA can issue one. Keep ECDSA certificates with `X25519MLKEM768` key exchange, shorten their lifetimes, and automate renewal so you can switch when CAs can issue them. Internally, where you control both trust stores, you can issue `ML-DSA-65` certificates now. See [X.509 PKI & mTLS](/systems/pki/).

## How do I check whether a site uses post-quantum TLS?

Use the [SSL Check](/ssl-check/), which reports whether a public hostname negotiates a hybrid ML-KEM group, or run `openssl s_client -connect example.com:443 -groups X25519MLKEM768` with OpenSSL 3.5 or later. The [Audit](/audit/) chapter has probes for TLS, SSH and databases.
