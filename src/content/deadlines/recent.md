---
order: 1
title: "The week of 30 November 2026"
who: "What was announced"
sourced: "primary"
source: { label: "CISA joint statement", href: "https://www.cisa.gov/news-events/news/joint-statement-recent-advances-cryptographic-and-cybersecurity-capabilities" }
---

No technical details of the underlying discoveries have been published. These are the public statements, in order.

## 1 Dec 2026

The UK NCSC issued a [statement on recent post-quantum cryptography research](https://www.ncsc.gov.uk/news/ncsc-statement-on-recent-post-quantum-cryptography-research): its advice to organisations is unchanged, including the focus on 2031 for migrating high-priority systems.

## 2 Dec 2026

The U.S. Office of the National Cyber Director, NSA and CISA said recent discoveries "impact the security of some cryptography currently in use", that they "do not present an immediate and widespread threat to that cryptography", and that industry and government should "expeditiously upgrade our digital infrastructure".

## 2 Dec 2026

NSA published [Immediate Actions to Push Toward Post-Quantum](https://www.nsa.gov/Press-Room/Press-Releases-Statements/Press-Release-View/Article/4662430/nsa-advises-immediate-transition-to-post-quantum-cryptography-to-protect-nation/) for national security systems, in this order: inventory where cryptography is used; move TLS services to TLS 1.3 with post-quantum settings; stand up post-quantum certificate authorities and roots of trust; replace certificates and re-sign software and firmware; apply vendor updates that enable post-quantum algorithms; isolate and monitor what cannot be upgraded. The inventory step singles out algorithms outside NSA's approved suites, naming elliptic curves other than P-384 and P-521, EdDSA and deprecated Diffie-Hellman groups, and the advisory offers the older CNSA 1.0 suite (P-384, RSA-3072 or larger) as an interim step where post-quantum options are not yet available.

## 2 Dec 2026

Amazon, Anthropic, Apple, Cloudflare, Google, Microsoft, OpenAI and Oracle published a [joint statement](https://www.anthropic.com/news/joint-statement-post-quantum-cryptography): "We strongly support the guidance issued by the U.S. government urging organizations to move to the algorithms in the National Institute of Standards and Technology (NIST) Post-Quantum Cryptography (PQC) standards and to accelerate the migration as soon as possible."

## 3 Dec 2026

Cloudflare moved its target for being [fully post-quantum from 2029 to 2027](https://blog.cloudflare.com/project-quantum-leap/), with the acceleration aimed at authentication: certificates, tokens and SSH.
