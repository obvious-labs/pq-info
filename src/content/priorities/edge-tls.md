---
order: 2
title: "Edge CDN & Origin Load Balancer TLS Key Exchange"
pri: "P0"
tone: "urgent"
role: "Infra"
meta: "Infra · Config Toggle"
delta: "ECDHE X25519 → `X25519MLKEM768` (0x11ec)"
link: { href: "/systems/#tls", label: "TLS blueprint →" }
---

Enable hybrid post-quantum key agreement on public domains and origin cloud load balancers (AWS ALB, GCP, NGINX/Envoy). Close the CDN-to-origin public internet gap.
