---
order: 4
tag: "Retroactive"
tone: "urgent"
title: "Public-Key Archives"
sub: "PGP · age · SOPS · JWE"
kicker: "Data Encrypted to RSA or Elliptic-Curve Public Keys"
headline: "Stored ciphertext is a recording that does not expire"
---

Backups, secrets files and exported data encrypted to a public key carry everything an attacker needs inside the file: the wrapped data key sits next to the ciphertext, protected only by RSA or an elliptic-curve exchange. Anyone holding a copy can keep it, so its protection has to last as long as the data matters.

## Step 1 :: The copy already exists

Encrypted backups in object storage, SOPS and sealed-secrets files in Git, PGP-encrypted exports mailed to partners, and JWE tokens in logs are all routinely copied outside your control.

## Step 2 :: Recipient key recovery

The file header names the recipient public key (`age1…`, a PGP key ID, an `RSA-OAEP` or `ECDH-ES` JWE header). Recovering that one private key would unwrap the data key for every file ever encrypted to it.

## Step 3 :: Exposed data

Unlike a TLS session, there is no handshake to upgrade later. Whatever was in the archive on the day it was copied would be exposed: database dumps, credentials, customer records.

### Mitigation: symmetric wrapping or post-quantum recipients {safe}

Wrap data keys with a symmetric KMS key (`AES-256-GCM`), which leaves no public key to attack. Where a public-key recipient is required, use a hybrid post-quantum one: age 1.3+ and SOPS 3.12+ support `age1pq1…` recipients, and GnuPG 2.5 can require post-quantum encryption.

### Action

Inventory every use of PGP, age, SOPS, sealed-secrets and JWE. Re-encrypt what you still control, rotate the credentials inside archives you do not, and stop creating new archives under classical public keys.
