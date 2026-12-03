---
phase: "b"
order: 1
title: "Enable hybrid X25519MLKEM768 on all public CDN zones and edge proxies"
owner: "Infra"
group: "hndl"
core: true
---

Negotiate IANA group `0x11ec` on TLS 1.3 across all customer-facing domains and API gateways.

```
openssl s_client -connect yourdomain.com:443 -tls1_3 -groups X25519MLKEM768
```
