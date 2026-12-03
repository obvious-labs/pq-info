---
order: 10
label: "Updaters & Signing"
pri: "P1"
tone: "warn"
kicker: "Software Supply Chain"
title: "Auto-Updaters & Release Signing (`Ed25519 + ML-DSA-65`)"
codeLabel: "Dual-Signature Updater Verification (Rust)"
seoTitle: "Post-quantum release signing: Ed25519 + ML-DSA-65"
description: "Require both an Ed25519 and an ML-DSA-65 signature in auto-updaters, so a forged classical signature cannot ship an update."
---

Protect desktop apps and CLI self-updaters against signature forgery by requiring both a classical `Ed25519` and a FIPS 204 `ML-DSA-65` signature to pass. Start early: the verifying key ships inside every installed copy, so this is the slowest key you own to replace.

This applies if you ship software that updates itself or that other people verify: desktop apps, CLIs, agents, firmware. A signature cannot be recorded now and broken later, but the key that checks it lives inside every installed copy, so the change takes as long as your slowest user takes to update. The sample is the whole idea. The real work is around it: creating and guarding a second key, signing with it in the release pipeline, and shipping a version that knows the new key.

```rust
pub fn verify_update_manifest(payload: &[u8], sigs: &Sigs) -> Result<(), Error> {
    ED25519_ROOT.verify_strict(payload, &sigs.ed25519)?;
    MLDSA65_ROOT.verify(payload, &sigs.mldsa65)?;
    Ok(())
}
```

- The function receives the update manifest and a pair of signatures over it.
- The first line checks the Ed25519 signature against a key compiled into the application. `verify_strict` also rejects malformed signatures and weak keys.
- The second line checks an ML-DSA-65 signature over the same bytes against a second compiled-in key.
- The `?` after each call returns on failure, so no path accepts an update with only one valid signature. An attacker has to break both algorithms.

## Both must pass {safe}

Requiring both signatures means a forger has to break elliptic curves and ML-DSA. Accepting either one would be weaker than what you have now. NIST accepts dual signatures in validated modules when one component is an approved scheme. These are two independent signatures; the IETF composite format (RFC 10073) is a separate, single-signature encoding.

## Ship the new key before you need it {warn}

Clients can only verify with keys they already hold. Release a version that carries the ML-DSA public key and enforces both signatures, then set a minimum-version floor so old clients update through it.

## Updater frameworks do not do this for you {warn}

Tauri's updater, Sparkle and minisign verify Ed25519 only, Electron's updater relies on platform code signing, and none documents a post-quantum option. The TUF specification allows any signature scheme but names only RSA, Ed25519 and ECDSA. Add the second check in your own code, as above, on top of the framework's signature.

## Platform code signing

Windows production signing is scheduled to become post-quantum by default in 2027. Android 17 adds APK Signature Scheme v3.2, a hybrid of a classical signer and `ML-DSA-65` or `ML-DSA-87`; keep the classical block for older devices. Apple has announced nothing for code signing or notarization. On Linux, RPM 6.0 can verify post-quantum OpenPGP signatures.

## Containers and artifacts

Sigstore's public instance, cosign and Notation sign with RSA or ECDSA today; cosign's ML-DSA support is an open, experimental work item with nothing released. Docker Content Trust shuts down on 8 December 2026. Record these as classical in your inventory and pin images by digest so a forged signature alone cannot substitute content.

## Firmware and decade-long roots

For keys that must outlast the hardware, consider the hash-based schemes: SLH-DSA (FIPS 205), or LMS/XMSS (SP 800-208), which NSA's CNSA 2.0 approves for firmware and software signing. NSA also approves ML-DSA-87 for all signing, and advises starting now with LMS or XMSS where the design allows, because validated implementations have been available longer. Platform support is arriving: TPM 2.0 version 185 adds ML-KEM and ML-DSA, and Microsoft has published post-quantum Secure Boot requirements for Windows 27H2, off by default.
