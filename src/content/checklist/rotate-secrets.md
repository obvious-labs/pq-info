---
phase: "c"
order: 2
title: "Rotate long-lived secrets that crossed classical channels"
owner: "Security"
group: "hndl"
core: false
guides: ["systems/secrets", "vectors/ecdh"]
---

Database passwords, API keys and signing secrets sent over classical TLS or SSH before you migrated could have been recorded. Rotate the long-lived ones once the channel is hybrid, starting with those that also sit in public-key-encrypted copies outside your control. This is routine hygiene, not an incident response.
