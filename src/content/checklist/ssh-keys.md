---
phase: "d"
order: 4
title: "Inventory SSH host and user keys and move to short-lived SSH certificates"
owner: "Infra"
group: "auth"
core: false
guides: ["systems/ssh"]
---

Host keys, user keys and SSH certificates are RSA or elliptic-curve signatures until you replace them. Know where every key lives, issue short-lived certificates from a CA so a re-key is one change and not thousands, and add the hybrid `ssh-mldsa44-ed25519` key type once servers and clients run OpenSSH 10.6+.

```sh
ssh-keyscan -t rsa,ecdsa,ed25519 host | ssh-keygen -lf -
```
