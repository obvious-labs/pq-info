---
order: 9
label: "WireGuard & VPN"
pri: "P2"
kicker: "Private Networks"
title: "WireGuard, Tailscale & IPsec"
codeLabel: "WireGuard pre-shared key · strongSwan 6.0+"
seoTitle: "Post-quantum WireGuard, Tailscale and IPsec"
description: "Add post-quantum protection to WireGuard with a pre-shared key, and ML-KEM key exchange to IPsec IKEv2 with strongSwan 6."
---

WireGuard's `Noise_IKpsk2` handshake includes a 256-bit `PresharedKey` slot specifically designed to add post-quantum resistance on top of Curve25519. IPsec gateways can add an ML-KEM exchange to IKEv2.

A VPN tunnel can be recorded like any other traffic, and everything inside it inherits its protection. WireGuard has no algorithm negotiation, so its handshake cannot be upgraded in place. You add a secret that both ends mix into the handshake instead. IPsec does negotiate, so it gets a hybrid proposal. The samples cover WireGuard, then strongSwan.

```sh title="WireGuard"
wg genpsk > /etc/wireguard/pq.psk && chmod 600 /etc/wireguard/pq.psk

# Apply to a running interface (takes a file path):
wg set wg0 peer <PEER_PUBLIC_KEY> preshared-key /etc/wireguard/pq.psk

# Verify every peer has one:
wg show all preshared-keys
```

```ini title="wg0.conf"
# To make it permanent, /etc/wireguard/wg0.conf (takes the base64 key itself):
[Peer]
PresharedKey = <contents of pq.psk>
```

```text title="strongSwan"
# strongSwan 6.0+ (swanctl.conf): X25519 plus an additional ML-KEM-768 exchange
proposals = aes256gcm16-prfsha384-x25519-ke1_mlkem768
```

- `wg genpsk` creates a random 256-bit key, and `chmod 600` keeps it readable by root only. Use one key per pair of peers, and move it to the other end over a channel that is not itself the thing you are protecting.
- `wg set` applies the key to a running interface without a restart. Both ends need the same key or the handshake fails, so change them together.
- The `PresharedKey` line makes it permanent in the configuration file. Note the difference: `wg set` takes a file path, the configuration file takes the key itself.
- `wg show all preshared-keys` prints `(none)` beside any peer that does not have one.
- The strongSwan proposal reads left to right: AES-256-GCM, a SHA-384 PRF, X25519, and one additional key exchange using ML-KEM-768. Both gateways need to support it, and strongSwan needs a plugin that provides ML-KEM: `ml`, `botan`, `wolfssl`, or `openssl` built on OpenSSL 3.5+ (from 6.0.2).

## Static keys and Rosenpass {warn}

A static pre-shared key must reach both peers over a channel that is itself quantum-safe, and it protects past sessions only while it stays secret. Rosenpass runs a post-quantum key exchange (Classic McEliece plus Kyber) alongside WireGuard and rotates the pre-shared key about every two minutes.

## Tailscale

Tailscale 1.106+ adds an ephemeral ML-KEM-768 step to the WireGuard handshake automatically when both devices run it; older peers fall back to classical. Upgrade every node, then check for stragglers.

## IPsec / IKEv2

RFC 9370 lets IKEv2 add key exchanges, and strongSwan 6.0+ and Libreswan 5.4+ support ML-KEM with it. Libreswan 5.4 needs NSS 3.118.1 or later. AWS Site-to-Site VPN has accepted ML-KEM additional key exchanges on IKEv2 since November 2026; it is opt-in and existing tunnels do not change. Cloudflare's IPsec tunnels have supported ML-KEM since April 2026. Azure VPN Gateway and Google Cloud VPN document classical groups only; with those, use RFC 8784 pre-shared keys if both ends support them and keep PQ-TLS inside the tunnel.

## OpenVPN

OpenVPN's control channel is TLS, so a server and client both built on OpenSSL 3.5+ negotiate `X25519MLKEM768` by default; `tls-groups X25519MLKEM768:X25519` makes it explicit. OpenVPN Connect v3 does not use OpenSSL 3.5 and stays classical. A `tls-crypt` key adds what OpenVPN's manual calls "poor-man's" post-quantum security: it holds only while that shared key stays secret and has no forward secrecy.

## Inside the tunnel

Keep PQ-TLS on the connections inside the tunnel. The overlay is a second layer and should not be the only one.
