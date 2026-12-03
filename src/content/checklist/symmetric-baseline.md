---
phase: "e"
order: 1
title: "Verify AES-256 at rest and SHA-256 or stronger hashing"
owner: "Security"
group: "base"
core: false
---

Confirm disks, object storage and database snapshots use AES-256 with symmetric KMS keys. These need no re-encryption.

```
KMS KeySpec = SYMMETRIC_DEFAULT (AES-256-GCM)
```
