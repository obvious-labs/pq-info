---
order: 3
tag: "No Forward Secrecy"
tone: "urgent"
title: "If Static RSA Breaks"
sub: "RSA-OAEP · TLS 1.2 RSA"
kicker: "If Static RSA Key Transport or Wrapping Were Broken"
headline: "One recovered key would decrypt everything wrapped under it"
---

Encrypting symmetric keys directly under a long-lived `RSA-2048` public key (legacy TLS 1.2 `TLS_RSA_*` cipher suites or client-side `RSA-OAEP` database field wrapping) ties every past session and stored ciphertext to one key: if that RSA key were ever recovered, all of them would be readable. These patterns are worth retiring regardless, because they have no forward secrecy.

## Failure 01 :: Legacy TLS 1.2 RSA Suites

Each session encrypts its pre-master secret under the server's static RSA key. Recovering that key would decrypt every recorded session.

## Failure 02 :: Client-Side RSA-OAEP Wrapping

Database rows storing AES-256 Data Encryption Keys wrapped under a public RSA key could be decrypted offline from a leaked backup if the RSA key were recovered.

## Fix :: Symmetric KMS & TLS 1.3 {safe}

Disable all non-ECDHE TLS 1.2 suites, move to TLS 1.3 (hybrid groups do not exist in TLS 1.2), and wrap Data Encryption Keys using symmetric AES-256-GCM inside AWS/GCP KMS.
