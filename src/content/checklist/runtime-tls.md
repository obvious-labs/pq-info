---
phase: "b"
order: 4
title: "Upgrade backend runtime TLS clients (Go 1.24+, rustls aws-lc-rs, OpenSSL 3.5+, JDK 27+ or 25.0.5+)"
owner: "Backend"
group: "hndl"
core: true
guides: ["systems/runtimes", "systems/cloud-apis", "systems/k8s"]
---

Ensure outbound HTTPS requests to third-party APIs and internal services advertise `X25519MLKEM768`. Node.js bundles its own OpenSSL (22.20+ or 24.5+) and Java uses its own TLS stack (JDK 27+, or 25.0.5+), so check those separately from the base image. In Kubernetes, Istio 1.27+ can enforce it mesh-wide and Linkerd 2.19+ does by default.

```text
Remove custom Go CurvePreferences arrays that omit tls.X25519MLKEM768
```
