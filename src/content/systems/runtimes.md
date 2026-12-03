---
order: 4
label: "App Runtimes"
pri: "P1"
tone: "warn"
kicker: "Service Egress"
title: "Go, Rust, Python, Node.js, JVM & .NET Outbound TLS"
codeLabel: "Minimum versions that offer X25519MLKEM768 by default"
seoTitle: "Post-quantum TLS in Go, Rust, Python, Node.js, Java and .NET"
description: "The runtime and base-image versions that offer X25519MLKEM768 on outbound TLS, and how to check what each service actually negotiates."
---

Ensure your application containers offer `X25519MLKEM768` when acting as TLS clients calling external APIs (LLM providers, Stripe, AWS S3/KMS) or internal microservices. Each runtime gets its TLS stack from a different place, so each has its own minimum version.

This covers outbound connections, where your code is the TLS client. In most cases there is nothing to configure. You need a recent enough runtime or base image, and no pinned group list overriding its default. The sample is a reference list, not a single file: find the lines for each runtime you ship.

```go title="Go"
// Go 1.24+: on by default. Leave CurvePreferences unset; a custom list
// that omits tls.X25519MLKEM768 turns it off.
tlsCfg := &tls.Config{MinVersion: tls.VersionTLS13}
```

```text title="Rust"
# rustls 0.23.27+ with the aws-lc-rs provider prefers it by default.
# The ring provider has no post-quantum support.
```

```sh title="Java"
# JDK 27+ and JDK 25.0.5+ prefer it by default (JEP 527). To set it explicitly:
-Djdk.tls.namedGroups=X25519MLKEM768,x25519,secp256r1
```

```sh title="Node.js"
# Node.js bundles its own OpenSSL; the base image's version does not matter.
node -p process.versions.openssl   # needs 3.5+: Node 22.20+, 24.5+, 25, 26
```

```ini title="Python, Ruby, PHP, .NET"
# These use the system OpenSSL. 3.5+ offers the hybrid group by default.
# Base images with OpenSSL 3.5:
#   Debian 13 (trixie) · Ubuntu 26.04 · Alpine 3.22+ · Fedora 43+ · RHEL 10.1+
# Debian 12 (bookworm), Ubuntu 22.04 / 24.04 and Alpine 3.21 ship older
# versions: no hybrid.

# Only if a hardened /etc/ssl/openssl.cnf already pins groups:
openssl_conf = openssl_init
[openssl_init]
ssl_conf = ssl_sect
[ssl_sect]
system_default = system_default_sect
[system_default_sect]
MinProtocol = TLSv1.3
Groups = X25519MLKEM768:X25519:P-256
```

- Go: the `tls.Config` sets a minimum version and nothing else. The hybrid group comes from the default, so search your code for `CurvePreferences` and remove custom lists.
- Rust: the version and the crypto provider both matter. Check which provider your `rustls` features select, including through dependencies such as `reqwest`.
- Java: nothing to set on JDK 27 or 25.0.5 and later. The system property is for making the list explicit. To confirm, run with `-Djavax.net.debug=ssl:handshake` and look for `x25519mlkem768` in the server's `key_share`.
- Node.js: the command prints the OpenSSL version compiled into the `node` binary, which is the one that counts.
- Python, Ruby, PHP and .NET on Linux use the OpenSSL installed in the image, so the upgrade is a base image change.
- The `openssl.cnf` block sets the default for every program on the machine that uses the system OpenSSL. Add it only where a hardened file already pins groups. `MinProtocol = TLSv1.3` also stops calls to TLS 1.2 servers, so leave that line out if you still depend on any.

## The base image decides for most languages {warn}

A `python:3.12-bookworm` image links OpenSSL 3.0 and cannot negotiate the hybrid group however new the interpreter is. Moving to a `trixie` or current Alpine tag is usually the whole fix. Python gained a per-context `SSLContext.set_groups()` only in 3.15.

## Older JDKs

JDK 27 (September 2026) puts `X25519MLKEM768` first in its default list, and Oracle backported that to JDK 25 in update 25.0.5 (October 2026). Oracle's roadmap brings it to JDK 21 and 17 in the first half of 2027 and to JDK 11 and 8 in the second half. Until your release line has it, terminate outbound TLS in a sidecar or proxy that supports `X25519MLKEM768`. Other JDK vendors follow their own schedules, so check their release notes.

## A system policy can hold it off {warn}

OpenSSL 3.5 in the image is not always enough. RHEL 9.7 and Amazon Linux 2023 ship it with post-quantum groups disabled by the system crypto policy until you run `update-crypto-policies --set DEFAULT:PQ`. RHEL 10.1 enables them in every predefined policy.

## .NET and Windows

On Linux, .NET uses the system OpenSSL. On Windows it uses Schannel, where hybrid TLS is off until enabled with `Enable-TlsEccCurve -Name "X25519_MLKEM768" -Position 0`. .NET has no setting of its own for TLS groups. .NET 10 adds ML-KEM and ML-DSA classes for application code.

## Verify from inside the container

Check what each service actually negotiates against a known PQ endpoint. The runtime version in the Dockerfile is not proof: a pinned curve list, an old base image, or a vendored TLS library can each silently fall back to classical. In Node, `tlsSocket.getEphemeralKeyInfo()` reports the negotiated group, and in Python 3.15+ `SSLSocket.group()` does.
