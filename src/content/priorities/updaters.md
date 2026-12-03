---
order: 6
title: "Desktop/CLI Auto-Updaters & Release Signing"
pri: "P1"
tone: "warn"
role: "Client"
meta: "Client · Release Pipeline"
delta: "Ed25519 → `Ed25519 + ML-DSA-65` (both required)"
link: { href: "/systems/#signing", label: "Updater spec →" }
---

Require two signatures (classical `Ed25519` and post-quantum `ML-DSA-65`) on update manifests before executing downloaded binaries. The verifying key is baked into every installed client, so this is the slowest key you own to replace: start it early.
