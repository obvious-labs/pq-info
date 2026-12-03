---
phase: "c"
order: 2
title: "Rotate long-lived secrets that crossed classical channels"
owner: "Security"
group: "hndl"
core: false
guides: ["systems/secrets", "vectors/ecdh"]
---

Database passwords, API keys and signing secrets sent over classical TLS or SSH before you migrated may already be recorded. Rotate them once the channel is hybrid, and treat old public-key-encrypted copies outside your control as exposed.
