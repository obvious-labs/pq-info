---
order: 7
label: "Secrets & Backups"
pri: "P1"
tone: "warn"
kicker: "Data Encrypted to Public Keys"
title: "age, SOPS, PGP, Sealed Secrets & Key Wrapping"
codeLabel: "age 1.3+ and SOPS 3.12+"
seoTitle: "Post-quantum age, SOPS, PGP and Sealed Secrets"
description: "Move backups and secrets in Git to post-quantum or symmetric recipients with age and SOPS, and find files still encrypted to RSA or elliptic-curve keys."
---

A file encrypted to an RSA or elliptic-curve public key carries its own wrapped key. Anyone who copies the file can keep it until that key can be recovered, so this is the same exposure as recorded network traffic, without a handshake you can upgrade later.

This page is about files, not connections: encrypted backups, secrets committed to Git, and anything else encrypted to a public key and then stored. Change what new files are encrypted to, and find the files already written. The sample does them in order: a new key, the tool configuration, re-encryption, and a search.

```sh title="age"
# age 1.4+ generates hybrid post-quantum keys (ML-KEM-768 + X25519) by default
# and warns on legacy keys. On 1.3, add -pq.
age-keygen -o key.txt                # recipient starts with age1pq1...
age -r age1pq1... -o backup.tar.age backup.tar
```

```yaml title="SOPS"
# .sops.yaml, SOPS 3.12+: the same recipients as age
creation_rules:
  - age: age1pq1...
```

```sh title="Existing files"
# Re-encrypt existing SOPS files to the new recipient, then remove the old one
sops updatekeys secrets.enc.yaml

# Find legacy recipients still in the repo
grep -rIl -E "\bage1[a-z0-9]{58}\b|BEGIN PGP MESSAGE|kind: SealedSecret" .
```

- `age-keygen` writes a private key file and prints the public recipient. A hybrid recipient starts with `age1pq1`. `age -r` encrypts a file to it.
- The `creation_rules` lines belong in `.sops.yaml` and decide what new SOPS files are encrypted to.
- `sops updatekeys` re-wraps an existing file's data key for the recipients now in `.sops.yaml`. It does not change the secrets inside the file, which is why the first note below also asks you to rotate them.
- The `grep` lists files that mention a classical age recipient, contain a PGP message, or are Sealed Secrets. That is your list of places where classical recipients are still configured or recorded.

## Re-encrypting is not enough {urgent}

Copies of the old ciphertext still exist in Git history, old backups and third-party inboxes. After moving to a post-quantum or symmetric recipient, rotate the secrets that were inside: database passwords, API keys, signing secrets.

## Prefer symmetric wrapping where you can {safe}

A symmetric KMS key (`SYMMETRIC_DEFAULT`, AES-256-GCM) leaves no public key to attack. SOPS, backup tools and envelope encryption can all use one. Tools that are symmetric throughout, such as restic and borg, are not affected.

## Sealed Secrets {warn}

Bitnami sealed-secrets wraps each secret with RSA-OAEP under a 4096-bit RSA key and has no post-quantum option. `SealedSecret` manifests committed to Git are long-lived ciphertext under that key. Move to SOPS with a post-quantum or KMS recipient, or to an external secrets store, and rotate what was sealed.

## PGP

OpenPGP has a post-quantum standard (RFC 9980), but there are two formats in the field. GnuPG 2.5 encrypts to composite Kyber keys in its own LibrePGP format, with `--require-pqc-encryption` to refuse anything else, and reads RFC 9980 keys only from 2.5.23 with `--allow-9980`. rpgp implements RFC 9980; OpenPGP.js has no post-quantum release. Both sides need current and compatible software, so for partner exchanges agree the key type and format explicitly.

## Cloud KMS asymmetric keys

AWS KMS has `ML_KEM_768` and `ML_DSA_65` key specs, and Google Cloud KMS has `KEM_XWING`, ML-KEM and ML-DSA. Replace `RSA_*` and `ECC_*` keys used for encryption or wrapping with these or with symmetric keys.
