---
phase: "d"
order: 2
title: "Migrate internal same-boundary JWTs from RS256/ES256 to 256-bit HS256 HMAC"
owner: "Backend"
group: "auth"
core: false
guides: ["systems/jwt", "vectors/signatures"]
---

Where the same backend mints and verifies session tokens, switch to symmetric HMAC with strict `algorithms: ['HS256']` pinning. Do not share one signing secret across many services.

```js
jwt.verify(token, secret32Bytes, { algorithms: ['HS256'] })
```
