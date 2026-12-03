---
phase: "b"
order: 5
title: "Enable hybrid key exchange on database, cache and queue connections"
owner: "Backend"
group: "hndl"
core: true
guides: ["systems/databases"]
---

Credentials and query results cross these links on every request. PostgreSQL needs version 18 and an explicit `ssl_groups`, because its default is classical; Redis needs 8.12 for `tls-groups`. For managed services, probe the endpoint and ask the provider.

```sh
openssl s_client -connect db.internal:5432 -starttls postgres -groups X25519MLKEM768 </dev/null
```
