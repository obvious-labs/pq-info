---
order: 4
title: "Outbound Application Runtimes & Database Wire TLS"
pri: "P1"
tone: "warn"
role: "Backend"
meta: "Backend · Base Images"
delta: "Go 1.24+ · rustls (aws-lc-rs) · OpenSSL 3.5+"
link: { href: "/systems/#runtimes", label: "Runtime guide →" }
---

Upgrade service runtimes so outbound HTTPS requests (Stripe, LLM APIs, AWS KMS) and Postgres/Redis connections offer `X25519MLKEM768` in their `ClientHello`.
