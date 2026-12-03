---
phase: "d"
order: 5
title: "Automate short-lived certificates with a fresh key per renewal, and rotate token-signing keys"
owner: "Security"
group: "auth"
core: false
guides: ["systems/pki"]
---

Short lifetimes only narrow exposure when each renewal uses a new key, and they do not protect long-lived CA or identity-provider keys. The automation is what lets you switch to post-quantum certificates quickly once your CA issues them.

```sh
certbot certonly --preferred-profile shortlived --new-key -d example.com
```
