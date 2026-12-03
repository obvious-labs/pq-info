---
phase: "b"
order: 6
title: "Mix a 256-bit PresharedKey (or Rosenpass) into WireGuard and IPsec tunnels"
owner: "Infra"
group: "hndl"
core: false
guides: ["systems/vpns"]
---

Protect private mesh overlays against passive capture and keep PQ-TLS on all traffic inside the tunnel. Tailscale 1.106+ does this automatically; strongSwan 6.0+ and Libreswan 5.4+ can add ML-KEM to IKEv2.

```sh
wg show all preshared-keys   # no peer should print (none)
```
