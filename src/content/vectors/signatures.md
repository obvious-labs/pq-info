---
order: 2
tag: "Real-Time Forgery"
tone: "warn"
title: "If Signatures Break"
sub: "RSA · ECDSA · Ed25519"
kicker: "If RSA, ECDSA or Ed25519 Signatures Were Broken"
headline: "Signing keys could be derived from public keys"
---

A signature break does not decrypt recorded traffic that used post-quantum key exchange. It would let an attacker compute a private signing key from a published public key and forge signatures on live requests. Nothing needs to be recorded in advance, so nothing signed today is at risk later; the protection is to have a replacement ready before such a break, if one comes.

## Vector A · No MITM Needed :: JWT forgery from JWKS {urgent}

The attacker would download your public key from `/.well-known/jwks.json`, compute the private key offline, and mint valid `RS256`/`ES256` admin session tokens directly against your API.

## Vector B · Supply Chain :: Signed update forgery {urgent}

The attacker would extract the hardcoded `Ed25519` public key from your desktop/CLI binary, derive the private signing key, and sign a malicious update manifest, which still has to be delivered through a DNS or CDN hijack.

## Vector C · Active Network MITM :: Live TLS / SSH interception {warn}

The attacker would derive your TLS leaf certificate's private key from the public certificate, or a host key from `known_hosts`, and would then need a position on the network path to impersonate your server.

### Recorded PQ-TLS traffic stays encrypted {safe}

Even if an attacker recovered your classical ECDSA certificate private key, they still could not decrypt yesterday's recorded `X25519MLKEM768` TLS session. The certificate key only signed the transcript; it never encrypted the traffic.

### Action

Add dual `Ed25519 + ML-DSA-65` signatures to software updaters, switch internal JWTs from `RS256`/`ES256` to 256-bit `HS256` HMAC (no public key exists to invert), and inventory every certificate, SSH key and third-party signing key so each has a migration path.
