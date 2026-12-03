---
phase: "d"
order: 3
title: "Prepare cross-boundary tokens: version signature headers and raise proxy buffers to 16 KB"
owner: "Backend"
group: "auth"
core: false
guides: ["systems/jwt", "systems/tls"]
---

Tokens and webhooks that third parties verify cannot use HMAC; their path is ML-DSA (RFC 9964). Add an algorithm or version field now, and make sure NGINX/Envoy gateways accept 4.4 KB Base64 post-quantum signatures in headers.

```nginx
large_client_header_buffers 4 16k;
```
