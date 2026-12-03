---
phase: "e"
order: 2
title: "Enforce a daily CI handshake assertion against production TLS and SSH endpoints"
owner: "Infra"
group: "base"
core: false
guides: ["audit/probes", "ssl-check"]
---

Fail CI if any public domain drops back to classical `0x001d` (X25519) or `curve25519-sha256`, and lint IaC for classical-only TLS policies.

```sh
openssl s_client -connect $HOST:443 -tls1_3 -groups X25519MLKEM768 </dev/null   # non-zero exit = no hybrid
```
