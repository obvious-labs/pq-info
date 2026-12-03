---
phase: "d"
order: 1
title: "Require dual signatures (Ed25519 + ML-DSA-65) on desktop and CLI auto-updaters"
owner: "Client"
group: "auth"
core: true
guides: ["systems/signing", "vectors/signatures"]
---

Verify both a classical and a FIPS 204 post-quantum signature before executing any downloaded release binary. Ship the new public key in a release now; installed clients can only verify with keys they already hold.

```js
ED25519_PUB.verify(manifest) && MLDSA65_PUB.verify(manifest)
```
