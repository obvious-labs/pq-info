---
phase: "b"
order: 2
title: "Upgrade CDN-to-origin load balancers (AWS ALB/NLB, GCP, ingress) to PQ-TLS"
owner: "Infra"
group: "hndl"
core: true
guides: ["systems/cloud", "systems/tls"]
---

Close the origin gap where traffic between the CDN edge and cloud load balancer falls back to classical `X25519`.

```hcl
ssl_policy = "ELBSecurityPolicy-TLS13-1-2-Res-PQ-2025-09"
```
