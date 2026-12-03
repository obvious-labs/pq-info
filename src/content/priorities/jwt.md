---
order: 8
title: "Internal Same-Boundary JWTs & Signed URLs"
pri: "P2"
role: "Backend"
meta: "Backend · Code Change"
delta: "RS256 / ES256 → `HS256` (256-bit secret)"
link: { href: "/systems/jwt/", label: "JWT blueprint →" }
---

Where your backend both issues and verifies tokens, replace `RS256` / `ES256` with 256-bit `HS256` HMAC. Removes RSA and elliptic-curve keys from internal tokens and avoids 4.4 KB post-quantum signature headers.
