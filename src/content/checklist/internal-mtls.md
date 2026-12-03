---
phase: "d"
order: 6
title: "Pilot ML-DSA-65 certificates on one internal mTLS path"
owner: "Security"
group: "auth"
core: false
guides: ["systems/pki", "systems/k8s"]
---

Where you control both trust stores, issue from a post-quantum internal CA on a stack that supports ML-DSA in TLS 1.3 (OpenSSL 3.5+, Go 1.27+, rustls 0.23.44+). Start with one service pair to learn what your libraries, proxies and tooling do with the larger certificates.

```sh
openssl req -x509 -new -newkey mldsa65 -keyout ca.key -out ca.crt -noenc -subj "/CN=PQ CA"
```
