---
order: 12
label: "X.509 PKI & mTLS"
pri: "P3"
tone: "warn"
kicker: "Certificates · Start Now, Long Lead Time"
title: "Internal mTLS and public certificates"
codeLabel: "Internal ML-DSA-65 CA (OpenSSL 3.5+) and short-lived public certificates"
seoTitle: "Post-quantum certificates: ML-DSA-65 CAs and public TLS"
description: "Issue ML-DSA-65 certificates for internal mTLS with OpenSSL 3.5, and keep public sites on ECDSA with X25519MLKEM768 until CAs can issue post-quantum ones."
---

Every certificate you hold today is an RSA or elliptic-curve signature. Internally, where you control both trust stores, you can issue `ML-DSA-65` certificates now on stacks that support them. For public sites no CA can issue a post-quantum certificate yet: keep ECDSA leaves with `X25519MLKEM768` key exchange, shorten lifetimes, and be ready to switch.

Certificates are the long-lead item. The change depends on certificate authorities, browsers and libraries as well as on you. There is no recorded-traffic risk, which is why this ranks last, but the lead time is why you start now. The sample shows what you can do today: a post-quantum CA for internal services where you control both ends, and shorter-lived public certificates.

```sh title="Internal ML-DSA CA"
# Internal root CA with an ML-DSA-65 key (OpenSSL 3.5+)
openssl req -x509 -new -newkey mldsa65 -keyout internal-ca.key -out internal-ca.crt \
  -noenc -subj "/CN=Internal Post-Quantum mTLS CA" -days 365

# Confirm a peer authenticates with it
openssl s_client -connect svc.internal:443 -CAfile internal-ca.crt -brief </dev/null
#   Signature type: mldsa65
```

```sh title="Public certificates"
# Let's Encrypt short-lived profile (160 hours), new key each renewal
certbot certonly --preferred-profile shortlived --new-key -d example.com
```

- `openssl req` creates a self-signed root certificate with an ML-DSA-65 key, valid for a year. `-noenc` leaves the private key unencrypted on disk, which is fine for a trial. A real CA key belongs in an HSM or KMS.
- `openssl s_client` connects to a service while trusting only that CA. `Signature type: mldsa65` in the output shows the peer authenticated with an ML-DSA key.
- The `certbot` command requests Let's Encrypt's short-lived profile and a new key at every renewal. A new key is Certbot's default; `--new-key` overrides an earlier `--reuse-key`. `--preferred-profile` falls back to the default profile if the CA does not offer this one, and `--required-profile` fails instead. A shorter life limits how long a compromised or forged certificate is useful, and frequent automated renewal is what makes a later algorithm switch routine.

## What supports ML-DSA in TLS 1.3 {warn}

OpenSSL 3.5+, Go 1.27+, rustls 0.23.44+ with aws-lc-rs, and .NET 10. Chromium says it is adding ML-DSA server keys; a third-party report puts that in Chrome 150 for roots an administrator installs, which we have not confirmed from Chrome's own documentation. Envoy and the meshes built on it do not yet. Both ends of every connection need support, so test your exact versions and keep a classical chain available during the rollout.

## Private CA software

AWS Private CA issues ML-DSA certificates (`ML_DSA_44`, `ML_DSA_65`, `ML_DSA_87`), as do HashiCorp Vault PKI 2.2+ and EJBCA 9.1+. cert-manager and Google CA Service offer RSA, ECDSA and Ed25519 only; step-ca's support is not yet in a release.

## Short lifetimes, fresh keys

Let's Encrypt's `shortlived` profile issues 160-hour certificates. A short lifetime narrows exposure only if every renewal generates a new key, and it does not protect the long-lived CA keys above the leaf. Its main value here is that automated, frequent renewal makes the later switch to post-quantum certificates routine.

## Public post-quantum certificates

The public web is moving to Merkle Tree Certificates, not to ML-DSA in ordinary X.509: Chrome has said it has no immediate plan to add traditional post-quantum certificates to its root store. The design is still an IETF draft. Cloudflare plans to issue its first in early 2027, Let's Encrypt targets production in 2027, and Chrome plans a quantum-resistant root store in the third quarter of 2027. Chromium's roadmap adds post-quantum options first, then requires post-quantum CAs while still accepting classical server keys, and only much later requires post-quantum server keys. In the middle stage a CA can issue a post-quantum-signed certificate for the key you already have, so a site with automated issuance moves without changing its servers. Until a CA you use issues them, your job is automation and inventory.

## Classical keys you create in the meantime {warn}

Roots and other long-lived keys made today will still be in service when the algorithms change. Where ML-DSA is not yet an option, NSA's December 2026 advisory asks for RSA-3072 or P-384 as the base size for roots, and lists smaller curves such as P-256 and Ed25519 among the algorithms to find and replace. That guidance is written for national security systems. For everyone else it is a cheap precaution on new long-lived keys, not a reason to re-issue short-lived leaf certificates.

## DNSSEC and email signing

Neither has a standard yet. DNSSEC has an algorithm number assigned for ML-DSA-44 from an individual draft, with only test zones signed, and the DKIM working group's draft successor lists ML-DSA-44. Record your DNSSEC and DKIM keys in the inventory as classical signatures with no migration path today.

## SSH certificates

OpenSSH 10.6p2 accepts the hybrid `ssh-mldsa44-ed25519` type for certificate authorities. If you run an SSH CA, plan a second CA key of that type and distribute it to `TrustedUserCAKeys` alongside the current one.
