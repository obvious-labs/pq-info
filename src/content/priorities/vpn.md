---
order: 7
title: "WireGuard Mesh Overlays & Site-to-Site IPsec"
pri: "P2"
role: "Infra"
meta: "Infra · Mesh Config"
delta: "Curve25519 Noise → `Noise + PSK` (static or Rosenpass)"
link: { href: "/systems/#vpns", label: "VPN blueprint →" }
---

Standard WireGuard uses classical Curve25519. Mix in a 256-bit `PresharedKey`, ideally rotated by Rosenpass, add an ML-KEM exchange to IKEv2 where the gateway supports it, and enforce PQ-TLS inside the tunnel.
