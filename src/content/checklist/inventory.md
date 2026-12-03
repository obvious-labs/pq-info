---
phase: "a"
order: 1
title: "Inventory everything that uses RSA or elliptic curves (CBOM)"
owner: "Security"
group: "base"
core: true
guides: ["audit/prompts", "audit/probes"]
---

Catalog every TLS config, SSH key and library, JWT call, certificate and issuer, signing key, and public-key-encrypted backup across application and IaC repositories. CycloneDX 1.6 and later has a CBOM format if you want the result machine-readable. Everything below depends on this list being complete.
