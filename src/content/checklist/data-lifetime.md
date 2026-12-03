---
phase: "a"
order: 3
title: "Classify data by how long it must stay secret"
owner: "Security"
group: "base"
core: false
guides: ["vectors/ecdh", "vectors/pubkey-at-rest"]
---

Anything that must remain confidential for years and crosses a network or sits in a public-key-encrypted archive goes to the front of the queue. Short-lived data can follow the default order.
