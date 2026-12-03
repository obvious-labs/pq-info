---
order: 1
label: "Edge & Proxy TLS"
pri: "P0"
tone: "urgent"
kicker: "Network Ingress & Origin Hop"
title: "Self-Managed TLS Termination (`X25519MLKEM768`)"
codeLabel: "nginx, HAProxy, Envoy (OpenSSL 3.5.6+ where it applies)"
seoTitle: "Enable X25519MLKEM768 on NGINX, HAProxy and Envoy"
description: "Turn on hybrid post-quantum key exchange (X25519MLKEM768) in NGINX, HAProxy, Envoy, Caddy and Traefik, and log what clients negotiate."
---

Hybrid key exchange combines classical `X25519` and NIST FIPS 203 `ML-KEM-768` inside the TLS 1.3 key schedule (codepoint `0x11ec`, RFC 10024). It adds about 1.2 KB in each direction of the handshake. Clients that do not offer the group negotiate a classical one as before. Hybrid groups exist only in TLS 1.3.

This page is for anyone who terminates TLS on machines they run: reverse proxies, ingress controllers, and the origin servers that sit behind a CDN. The change is one line per proxy, a list of key exchange groups in order of preference, plus a log field so you can see what real clients negotiate. It can go out in one step, because the classical groups stay in the list as a fallback.

```nginx title="NGINX"
# NGINX / ingress-nginx (needs OpenSSL 3.5+; the default "auto" already prefers the hybrid)
ssl_protocols TLSv1.3;
ssl_ecdh_curve X25519MLKEM768/X25519:secp256r1;

# Log the negotiated group so you can measure real PQ coverage
log_format pq '$remote_addr $ssl_protocol $ssl_curve';
```

```text title="HAProxy"
# global section; the string is passed to the TLS library.
# The "/" needs OpenSSL 3.5+; on an AWS-LC build use colons only.
ssl-default-bind-curves X25519MLKEM768/X25519:secp256r1

# Log the negotiated group
log-format "%ci %[ssl_fc_protocol] %[ssl_fc_curve]"
```

```yaml title="Envoy"
# TlsParameters. Envoy 1.33+ accepts the name, and 1.40+ has it in the
# default list (the API reference still shows the old default).
ecdh_curves: [X25519MLKEM768, X25519, P-256]
```

- `ssl_protocols TLSv1.3` limits the listener to TLS 1.3, the only version that has hybrid groups. If you still serve TLS 1.2 clients, keep `TLSv1.2` in the list; those clients get classical key exchange.
- `ssl_ecdh_curve` is the list of groups the server accepts. The `/` is OpenSSL 3.5 syntax that splits the list into preference tiers: the server uses the hybrid group whenever the client supports it, asking the client to retry if it guessed a classical one, and falls back to `X25519` or `secp256r1` only for clients that do not.
- `log_format` adds `$ssl_curve`, the group each connection negotiated. Counting its values in the access log gives the share of traffic that is protected. NGINX before 1.27.5 prints the hybrid group as `0x11ec` instead of its name.
- The HAProxy and Envoy samples are the same list in each proxy's syntax. HAProxy hands the string to the TLS library it was built with, so it needs OpenSSL 3.5 as well, and `ssl_fc_curve` is its equivalent of `$ssl_curve`. Envoy ships its own TLS library (BoringSSL), so the system OpenSSL version does not affect it.
- Caddy 2.10+ uses the hybrid group by default. Traefik follows Go's default, which includes it, unless `curvePreferences` is set; 3.5+ accepts the name there. They need a version, not a setting.

## CDN-to-origin traffic {urgent}

Enabling PQ-TLS at the CDN only protects the browser-to-CDN leg. Unless your origin load balancer or ingress also negotiates `X25519MLKEM768`, traffic between the CDN and your cloud VPC crosses public peering links over classical `X25519`. See the Cloud Load Balancers blueprint for which managed hops support it. In the week to 3 December 2026, [Cloudflare Radar](https://radar.cloudflare.com/post-quantum) found that 29.5% of scanned customer origins supported the hybrid group, against 72.7% of human requests on the visitor side.

## Enabled is not negotiated {warn}

A connection is only protected when the client also offers the hybrid group. Log the negotiated group and track the share of PQ handshakes. The larger `ClientHello` spans two packets, which some older middleboxes and load balancers mishandle, so roll out with monitoring.

## A colon-separated list does not set a preference {warn}

With `X25519MLKEM768:X25519:secp256r1`, OpenSSL treats all three groups as equally good and takes whichever one the client sent a key share for. Current browsers and libraries send a hybrid share first, so they still get it, but a client that supports the hybrid group and guesses classical stays classical. The `/` form above closes that gap, and so does leaving the setting at its default. Envoy uses BoringSSL, which has no tier syntax and follows the order of its list.

## Use OpenSSL 3.5.6 or later {warn}

OpenSSL 3.5.0 added the hybrid groups and prefers them by default. Versions 3.5.0 to 3.5.5 and 3.6.0 to 3.6.1 have CVE-2026-2673: a server whose group list uses the `DEFAULT` keyword loses the preference tiers and may not steer clients to the hybrid group. The built-in default and an explicit list, as above, are not affected. Patch anyway.

## Which clients offer it

Chrome and Edge 131, Firefox 132 (145 on Android), and Safari and other apps using the system TLS on iOS 26 and macOS 26 offer the hybrid group by default. curl and most command-line tools follow the TLS library they were built with. Traffic from older browsers, bots and embedded clients is where the classical share of your log comes from.

## Why hybrid {safe}

The session key depends on both `X25519` and `ML-KEM-768`, so an attacker has to break both. That protects you if elliptic curves fall, and equally if a flaw is found in the newer lattice scheme. NIST accepts hybrid key establishment in validated modules when one component is an approved scheme.

## If you follow NSA's suites

NSA's December 2026 advisory tells national security systems to remove "weaker elliptic-curve" options from key exchange preferences, having named curves other than P-384 and P-521 in its inventory step, and to configure any hybrid according to RFC 10024. That RFC also defines `SecP384r1MLKEM1024`, which OpenSSL 3.5 supports. The samples here keep `X25519` and `secp256r1` as fallbacks for compatibility; swap them for `secp384r1` if that guidance binds you, and expect to lose some older clients.

## Classical certificates in TLS 1.3

In TLS 1.3 the certificate signs the live handshake transcript; it does not encrypt the session key. Pairing `X25519MLKEM768` with an existing ECDSA certificate protects recorded traffic today. The certificate is still an elliptic-curve signature and is on the migration list: see the PKI blueprint.

## Windows servers

Schannel on Windows 11 (24H2 and later) and Windows Server 2025, with the mid-2026 updates installed, supports hybrid TLS 1.3 but ships with it off. Enable it with `Enable-TlsEccCurve -Name "X25519_MLKEM768" -Position 0` from an elevated PowerShell; Group Policy overrides the setting.
