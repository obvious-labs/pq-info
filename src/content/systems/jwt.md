---
order: 11
label: "JWTs & Auth"
pri: "P2"
tone: "warn"
kicker: "Application Authentication"
title: "JWTs, Sessions & Webhooks (`RS256` → `HS256` or `ML-DSA-65`)"
codeLabel: "Same-Boundary JWT Verification (TypeScript / Node)"
seoTitle: "Post-quantum JWTs: from RS256 to HS256 or ML-DSA-65"
description: "Replace RS256 and ES256 JWTs with HS256 inside your own backend, and plan for ML-DSA-65 where others verify, given its 3.3 KB signatures."
---

An `ML-DSA-65` signature is 3,309 bytes raw (~4.4 KB Base64), which exceeds the 4 KB cookie limit on its own and crowds default 8 KB header buffers. For tokens issued and verified inside your own backend boundary, switch to 256-bit `HS256` HMAC. For tokens that others verify, plan for ML-DSA.

Tokens are short-lived, so there is nothing stored to decrypt later. The risk is forgery, once a signing key can be recovered from the public key you publish. The answer depends on who verifies the token. For tokens your own services both issue and verify, move to symmetric signing now. For tokens that third parties verify, you need a public-key signature, which means waiting for ML-DSA support and making room for its size. The sample is the first case.

```ts
const HMAC_SECRET = Buffer.from(process.env.JWT_HMAC_256_HEX!, 'hex'); // 32 bytes

export function signSession(payload: object): string {
  return jwt.sign(payload, HMAC_SECRET, {
    algorithm: 'HS256',
    expiresIn: '15m'
  });
}

export function verifySession(token: string) {
  // Pin algorithms: ['HS256'] to block alg:none and RSA key-confusion attacks
  return jwt.verify(token, HMAC_SECRET, { algorithms: ['HS256'] });
}
```

- `HMAC_SECRET` is 32 random bytes read from the environment as hex (`openssl rand -hex 32` makes one). There is no public half for anyone to attack.
- `signSession` signs with `HS256` and a 15-minute expiry, which limits how long a stolen token is useful.
- `verifySession` passes `algorithms: ['HS256']`, so the verifier decides the algorithm and the token's own header does not.
- The same secret signs and verifies. That is why this only suits services inside one trust boundary, as the second note below explains.

## Internal HMAC properties {safe}

Symmetric 256-bit HMAC exposes no public key in JWKS to invert, adds only a 32-byte tag to the token, verifies in about a microsecond, and is not affected by Shor's algorithm.

## Every verifier can also sign {warn}

With HMAC, any service holding the secret can mint tokens. Use it only where issuer and verifier are the same service or the same trust boundary. If many services verify, have them call the issuer or use per-service secrets; do not spread one signing secret across the fleet.

## Tokens that others verify {warn}

ML-DSA for JWTs is standardized in RFC 9964: `alg` values `ML-DSA-44`, `ML-DSA-65` and `ML-DSA-87`, with JWK key type `AKP`. Library support is uneven: panva `jose` has it from 6.1.0 (on Node.js 24.7+), while `jsonwebtoken`, `golang-jwt`, PyJWT and Nimbus JOSE+JWT have not released it. If you issue tokens to third parties, publish a second JWKS key with the new algorithm, let verifiers opt in, and keep the token out of cookies.

## Make room for larger tokens

Raise proxy header buffers (`large_client_header_buffers 4 16k;` in NGINX), and add an algorithm or version field to webhook signature headers now so a second signature can be introduced without breaking receivers.

## Encrypted tokens (JWE)

A JWE encrypted with `RSA-OAEP` or `ECDH-ES` is data encrypted to a public key, so it is exposed to record-now, decrypt-later wherever the token is logged or stored. JOSE has no post-quantum key agreement standard yet. Inside one trust boundary use symmetric key management (`dir` or `A256KW`); otherwise keep sensitive claims out of the token.

## Passkeys and WebAuthn

Passkeys sign with elliptic-curve keys. That is a forgery risk only, with nothing to decrypt later, and the fix belongs to authenticator vendors. Support is at an early stage: 1Password can create ML-DSA passkeys, Yubico has a post-quantum key in public beta, and the FIDO Alliance's list of allowed algorithms that includes ML-DSA is still a review draft. Nothing to change yet; add it to the vendor register.

## External OIDC (Okta / Google / Entra)

As of December 2026, Google and Microsoft Entra advertise `RS256` only for ID tokens, and we found no announcement of post-quantum token signing from the large hosted identity providers. Among self-hosted ones, authentik 2026.11 can sign tokens with ML-DSA and Keycloak is tracking it. Exchange the external ID token immediately for an internal `HS256` session. A short token lifetime does not stop forgery if the provider's signing key itself is recovered, so ask each provider for its signing-key rotation schedule and its post-quantum plan.
