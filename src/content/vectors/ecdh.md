---
order: 1
tag: "Retroactive"
tone: "urgent"
title: "If ECDH / DH Breaks"
sub: "X25519 · P-256 · DH"
kicker: "If Elliptic-Curve or Finite-Field Diffie-Hellman Were Broken"
headline: "Recorded sessions could be decrypted offline"
---

No public technique does this today. If one appeared, an attacker with saved packet captures (`.pcap`) could recover the ephemeral private key from a recorded handshake, derive the session key, and decrypt the archived payload offline. This is the one scenario that reaches back in time, which is why key exchange is the first thing to change.

## Step 1 :: Traffic capture

During a classical `X25519` TLS 1.3 or SSH handshake, ephemeral public keys `g^a` and `g^b` cross the wire in plaintext before encrypting the session with AES-256.

## Step 2 :: Key recovery

With a break of the underlying problem, the adversary would compute the private scalar `a` from the archived `g^a`, reconstruct the shared secret `g^(ab)`, and derive the AES-256 session key offline.

## Step 3 :: Exposed data

Decrypting old SSH and HTTPS sessions would expose every unrotated credential sent inside them: production DB passwords, `.env` files, API keys, and customer PII.

### Mitigation: hybrid key exchange {safe}

TLS 1.3 derives the session key from both secrets: `HKDF(SharedSecret_MLKEM768 || SharedSecret_X25519)`. An attacker has to break both. If `X25519` falls, the `ML-KEM-768` secret still protects the recording; if a flaw is found in ML-KEM, `X25519` still does.

### Action

Enable `X25519MLKEM768` on all ingress/origin TLS and `mlkem768x25519-sha256` on OpenSSH, then rotate any long-lived secrets that previously traversed classical channels.
