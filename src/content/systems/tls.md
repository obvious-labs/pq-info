---
order: 1
label: "Edge & Proxy TLS"
pri: "P0"
tone: "urgent"
kicker: "Network Ingress & Origin Hop"
title: "Self-Managed TLS Termination (`X25519MLKEM768`)"
codeLabel: "nginx, HAProxy, Envoy (OpenSSL 3.5.6+ where it applies)"
---

Hybrid key exchange combines classical `X25519` and NIST FIPS 203 `ML-KEM-768` inside the TLS 1.3 key schedule (codepoint `0x11ec`, RFC 10024). It adds about 1.2 KB in each direction of the handshake. Clients that do not offer the group negotiate a classical one as before. Hybrid groups exist only in TLS 1.3.

This page is for anyone who terminates TLS on machines they run: reverse proxies, ingress controllers, and the origin servers that sit behind a CDN. The change is one line per proxy, a list of key exchange groups in order of preference, plus a log field so you can see what real clients negotiate. It can go out in one step, because the classical groups stay in the list as a fallback.

```nginx title="NGINX"
# NGINX / ingress-nginx (needs OpenSSL 3.5+; the default "auto" already prefers the hybrid)
ssl_protocols TLSv1.3;
ssl_ecdh_curve X25519MLKEM768:X25519:secp256r1;

# Log the negotiated group so you can measure real PQ coverage
log_format pq '$remote_addr $ssl_protocol $ssl_curve';
```

```text title="HAProxy"
# global section; the string is passed to OpenSSL
ssl-default-bind-curves X25519MLKEM768:X25519:secp256r1
```

```yaml title="Envoy"
# TlsParameters; the documented default is still X25519, P-256
ecdh_curves: [X25519MLKEM768, X25519, P-256]
```

- `ssl_protocols TLSv1.3` limits the listener to TLS 1.3, the only version that has hybrid groups. If you still serve TLS 1.2 clients, keep `TLSv1.2` in the list; those clients get classical key exchange.
- `ssl_ecdh_curve` is the list of groups the server accepts, most preferred first. The hybrid group leads, and `X25519` and `secp256r1` remain for clients that do not offer it.
- `log_format` adds `$ssl_curve`, the group each connection negotiated. Counting its values in the access log gives the share of traffic that is protected.
- The HAProxy and Envoy samples are the same list in each proxy's syntax. HAProxy hands the string to OpenSSL, so it needs OpenSSL 3.5 as well. Envoy ships its own TLS library, so the system OpenSSL version does not affect it.
- Caddy 2.10+ and Traefik 3.5+ support the hybrid group, and Caddy prefers it by default. They need a version, not a setting.

## CDN-to-origin traffic {urgent}

Enabling PQ-TLS at the CDN only protects the browser-to-CDN leg. Unless your origin load balancer or ingress also negotiates `X25519MLKEM768`, traffic between the CDN and your cloud VPC crosses public peering links over classical `X25519`. See the Cloud Load Balancers blueprint for which managed hops support it. In the week to 3 December 2026, [Cloudflare Radar](https://radar.cloudflare.com/post-quantum) found that 29.5% of scanned customer origins supported the hybrid group, against 72.7% of human requests on the visitor side.

## Enabled is not negotiated {warn}

A connection is only protected when the client also offers the hybrid group. Log the negotiated group and track the share of PQ handshakes. The larger `ClientHello` spans two packets, which some older middleboxes and load balancers mishandle, so roll out with monitoring.

## Use OpenSSL 3.5.6 or later {warn}

OpenSSL 3.5.0 added the hybrid groups and prefers them by default. Versions before 3.5.6 have CVE-2026-2673: a server whose group list uses the `DEFAULT` keyword may fail to steer clients to the hybrid group. Name the groups explicitly, as above, or patch.

## Why hybrid {safe}

The session key depends on both `X25519` and `ML-KEM-768`, so an attacker has to break both. That protects you if elliptic curves fall, and equally if a flaw is found in the newer lattice scheme. NIST accepts hybrid key establishment in validated modules when one component is an approved scheme.

## Classical certificates in TLS 1.3

In TLS 1.3 the certificate signs the live handshake transcript; it does not encrypt the session key. Pairing `X25519MLKEM768` with an existing ECDSA certificate protects recorded traffic today. The certificate is still an elliptic-curve signature and is on the migration list: see the PKI blueprint.

## Windows servers

Schannel on Windows 11 and Windows Server 2025 supports hybrid TLS 1.3 but ships with it off. Enable it with `Enable-TlsEccCurve -Name "X25519_MLKEM768" -Position 0` from an elevated PowerShell; Group Policy overrides the setting.
