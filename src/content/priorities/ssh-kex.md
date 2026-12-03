---
order: 3
title: "OpenSSH Bastions, Production Hosts & CI Runners"
pri: "P0"
tone: "urgent"
role: "Infra"
meta: "Infra · 1-Line Config"
delta: "curve25519-sha256 → `mlkem768x25519-sha256`"
link: { href: "/systems/#ssh", label: "SSH blueprint →" }
---

Add post-quantum hybrid key exchange in `sshd_config` across bastions, production hosts, and CI runners, then remove the classical algorithms once every client is confirmed.
