---
order: 3
tag: "No Forward Secrecy"
tone: "urgent"
title: "Static RSA Falls"
sub: "RSA-OAEP · TLS 1.2 RSA"
kicker: "Static RSA Key Transport & Envelope Wrapping Breaks"
headline: "One static private key decrypts every wrapped key"
---

Encrypting symmetric keys directly under a long-lived `RSA-2048` public key (legacy TLS 1.2 `TLS_RSA_*` cipher suites or client-side `RSA-OAEP` database field wrapping) collapses all historical sessions and stored ciphertexts the moment that single RSA public key is inverted.

## Failure 01 :: Legacy TLS 1.2 RSA Suites

Each session encrypts its pre-master secret under the server's static RSA key. Recovering that key decrypts every recorded session.

## Failure 02 :: Client-Side RSA-OAEP Wrapping

Database rows storing AES-256 Data Encryption Keys wrapped under a public RSA key can be decrypted offline from any leaked backup.

## Fix :: Symmetric KMS & TLS 1.3 {safe}

Disable all non-ECDHE TLS 1.2 suites, move to TLS 1.3 (hybrid groups do not exist in TLS 1.2), and wrap Data Encryption Keys using symmetric AES-256-GCM inside AWS/GCP KMS.
