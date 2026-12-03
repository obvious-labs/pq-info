---
order: 2
title: "What changed in December 2026"
note: "Last reviewed 3 December 2026"
---

## What has been said

On 2 December 2026 the U.S. Office of the National Cyber Director, NSA and CISA said that recent discoveries "impact the security of some cryptography currently in use", that they "do not present an immediate and widespread threat to that cryptography", and that industry and government should "expeditiously upgrade our digital infrastructure". Amazon, Anthropic, Apple, Cloudflare, Google, Microsoft, OpenAI and Oracle published a [joint statement](https://www.anthropic.com/news/joint-statement-post-quantum-cryptography): "We strongly support the guidance issued by the U.S. government urging organizations to move to the algorithms in the National Institute of Standards and Technology (NIST) Post-Quantum Cryptography (PQC) standards and to accelerate the migration as soon as possible."

The next day Cloudflare moved its target for being fully post-quantum from 2029 to 2027, with the acceleration aimed at authentication: certificates, tokens and SSH. Asked what is affected, Cloudflare's CEO [answered](https://x.com/eastdakota/status/2128333858798186982): "Assume anything that uses RSA or Elliptic Curve cryptography."

## What it means for this guide

No technical details are public, and nothing published says RSA or elliptic curves are broken today. The practical change is the schedule: signatures and certificates used to be work for later, and are now work to start alongside key exchange. Begin with an inventory of every place RSA or elliptic curves appear. NSA's advisory for national security systems goes a step further for what cannot move yet: it treats P-384 and RSA-3072 or larger as the interim classical choice and flags smaller curves, including P-256, X25519 and Ed25519, in the inventory. It gives no reason, and it does not apply outside those systems, but it costs little to follow when you are creating a new long-lived key anyway.

The recommendations here use hybrid schemes, which stay secure as long as either the classical or the post-quantum half holds, and symmetric cryptography, which is not affected. The dates governments and vendors have set are in the [Deadlines](/deadlines/) chapter.
