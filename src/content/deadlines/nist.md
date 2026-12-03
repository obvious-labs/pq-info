---
order: 3
title: "NIST: when RSA and elliptic curves leave the standards"
who: "NIST IR 8547 (final, October 2026)"
sourced: "primary"
source: { label: "NIST IR 8547", href: "https://csrc.nist.gov/pubs/ir/8547/final" }
---

Applies to RSA, ECDSA, EdDSA, and finite-field and elliptic-curve Diffie-Hellman at every key size; larger keys get no extension. NIST describes hybrids as temporary measures. NIST recommends `ML-KEM-768` as the default parameter set, and will accept hybrid key establishment and dual signatures in validated modules when at least one component is a NIST-approved scheme.

## After 2030

Quantum-vulnerable public-key algorithms are **deprecated**: still usable, with the data owner accepting the risk. Symmetric algorithms at the 112-bit level and SHA-1 are disallowed.

## After 2035

Quantum-vulnerable public-key algorithms are **disallowed** under NIST standards and guidelines.

## Unchanged

Symmetric primitives with at least 128 bits of classical security remain approved. AES-128, AES-192 and AES-256 all stay; there is no AES-256 mandate.
