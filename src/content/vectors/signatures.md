---
order: 2
tag: "Real-Time Forgery"
tone: "warn"
title: "Signatures Fall"
sub: "RSA · ECDSA · Ed25519"
kicker: "RSA, ECDSA & Ed25519 Signatures Break"
headline: "Private signing keys are derived from public keys"
---

A signature break does not decrypt recorded traffic that used post-quantum key exchange. It lets an attacker compute a private signing key from a published public key and forge signatures on live requests. Nothing needs to be recorded in advance, so the only defense is to have migrated before the break arrives.

## Vector A · No MITM Needed :: JWT forgery from JWKS {urgent}

The attacker downloads your public key from `/.well-known/jwks.json`, computes the private key offline, and mints valid `RS256`/`ES256` admin session tokens directly against your API.

## Vector B · Supply Chain :: Signed update forgery {urgent}

The attacker extracts the hardcoded `Ed25519` public key from your desktop/CLI binary, derives the private signing key, and signs a malicious update manifest served via DNS/CDN hijack.

## Vector C · Active Network MITM :: Live TLS / SSH interception {warn}

The attacker derives your TLS leaf certificate's private key from the public certificate, or a host key from `known_hosts`, and actively intercepts live connections to impersonate your server.

### Recorded PQ-TLS traffic stays encrypted {safe}

Even if an attacker recovers your classical ECDSA certificate private key tomorrow, they still cannot decrypt yesterday's recorded `X25519MLKEM768` TLS session. The certificate key only signed the transcript; it never encrypted the traffic.

### Action

Add dual `Ed25519 + ML-DSA-65` signatures to software updaters, switch internal JWTs from `RS256`/`ES256` to 256-bit `HS256` HMAC (no public key exists to invert), and inventory every certificate, SSH key and third-party signing key so each has a migration path.
