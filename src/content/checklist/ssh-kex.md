---
phase: "b"
order: 3
title: "Enforce post-quantum KexAlgorithms on all OpenSSH servers and bastions"
owner: "Infra"
group: "hndl"
core: true
guides: ["systems/ssh", "audit/probes"]
---

Require `mlkem768x25519-sha256` (OpenSSH 9.9+) or `sntrup761x25519-sha512@openssh.com` (8.5+) in `/etc/ssh/sshd_config`, after confirming every client supports one of them.

```sh
ssh -vvv bastion.yourdomain.com 2>&1 | grep "kex: algorithm"
```
