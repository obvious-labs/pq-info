---
order: 2
title: "What changed in December 2026"
note: "Last reviewed 3 December 2026"
---

## What has been said

On 2 December 2026 the U.S. Office of the National Cyber Director, NSA and CISA said that recent discoveries "impact the security of some cryptography currently in use", that they "do not present an immediate and widespread threat to that cryptography", and that industry and government should "expeditiously upgrade our digital infrastructure". Eight technology companies, including Amazon, Apple, Google and Microsoft, published a joint statement supporting that guidance.

The next day Cloudflare moved its target for being fully post-quantum from 2029 to 2027, with the acceleration aimed at authentication: certificates, tokens and SSH. Asked what is affected, Cloudflare's CEO answered: "Assume anything that uses RSA or Elliptic Curve cryptography."

## What it means for this guide

No technical details are public, and nothing published says RSA or elliptic curves are broken today. The practical change is the schedule: signatures and certificates used to be work for later, and are now work to start alongside key exchange. Begin with an inventory of every place RSA or elliptic curves appear.

The recommendations here use hybrid schemes, which stay secure as long as either the classical or the post-quantum half holds, and symmetric cryptography, which is not affected. The dates governments and vendors have set are in the [Deadlines](/deadlines/) chapter.
