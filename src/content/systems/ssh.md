---
order: 3
label: "OpenSSH"
pri: "P0"
tone: "urgent"
kicker: "Administrative Access"
title: "OpenSSH Bastions, Servers & Automation"
codeLabel: "/etc/ssh/sshd_config"
seoTitle: "Post-quantum SSH: mlkem768x25519-sha256 in OpenSSH"
description: "Enable hybrid post-quantum key exchange in OpenSSH (mlkem768x25519-sha256, the default since 10.0), check what clients negotiate, then enforce it."
---

OpenSSH added `mlkem768x25519-sha256` in 9.9 and made it the default in 10.0. `sntrup761x25519-sha512@openssh.com` has been available since 8.5 and the default since 9.0. CIS/STIG hardening templates routinely overwrite `KexAlgorithms` with classical curves.

This applies to every `sshd` you run: bastions, servers, Git hosts, and the machines that automation logs in to. The configuration below is the end state, in which a client that cannot do hybrid key exchange is refused. To get there, confirm what your clients negotiate today, using the notes below, then enforce.

```sshconfig
# Enforce hybrid post-quantum key exchange only
KexAlgorithms mlkem768x25519-sha256,sntrup761x25519-sha512@openssh.com

# 256-bit symmetric ciphers (already post-quantum safe)
Ciphers chacha20-poly1305@openssh.com,aes256-gcm@openssh.com
MACs hmac-sha2-512-etm@openssh.com,hmac-sha2-256-etm@openssh.com

# OpenSSH 10.6+: add a hybrid post-quantum host key alongside the existing ones
#   ssh-keygen -t mldsa44-ed25519 -f /etc/ssh/ssh_host_mldsa44_ed25519_key -N ""
HostKey /etc/ssh/ssh_host_mldsa44_ed25519_key
HostKey /etc/ssh/ssh_host_ed25519_key
```

- `KexAlgorithms` lists only the two hybrid exchanges, so a classical-only client fails to connect. In SSH the client's order decides among the algorithms both sides support, which means that leaving `curve25519-sha256` on the end as a fallback does not guarantee hybrid for clients that prefer it.
- `Ciphers` and `MACs` are not post-quantum changes. They keep the session on 256-bit ciphers. Both ciphers are authenticated on their own, so the `MACs` line only matters if someone later adds a cipher that is not.
- The commented `ssh-keygen` line creates a hybrid ML-DSA and Ed25519 host key. `sshd` offers every `HostKey` it is given, so older clients keep verifying the Ed25519 key they already trust while 10.6 clients can use the new one.
- Run `sshd -t` to check the file, then reload. Keep an existing session open until a new login has succeeded.

## Check clients before enforcing {warn}

A hybrid-only list locks out OpenSSH clients older than 8.5 and any library without these algorithms. Add the hybrid algorithms first, watch the logs, then remove the classical ones.

## Client and library versions {warn}

Minimum versions with a hybrid key exchange: PuTTY 0.78 (`sntrup761`) and 0.83 (ML-KEM), WinSCP 6.5, Dropbear 2025.87, libssh 0.12, AsyncSSH 2.18, Apache MINA SSHD 2.15 and JSch 0.2.22. `golang.org/x/crypto/ssh` (v0.38.0+, built with Go 1.24+) and Paramiko (5.1.0+ with a `cryptography` build that exposes ML-KEM) support ML-KEM only, so keep `mlkem768x25519-sha256` in the list for them. libssh2 and the Node.js `ssh2` package have no released support as of December 2026: anything built on them, including many deployment tools and editors, needs the classical fallback or a different client.

## Hosted Git

GitHub.com has accepted `sntrup761x25519-sha512` since September 2025 and `mlkem768x25519-sha256` since October 2026 (GitHub Enterprise Server 3.19 and 3.24). GitLab.com and Bitbucket Cloud negotiated `mlkem768x25519-sha256` when probed on 3 December 2026. Azure DevOps and AWS CodeCommit offered only classical Diffie-Hellman. Your client decides, so an old Git client or CI image still connects classically to a host that supports hybrid.

## Let OpenSSH tell you

OpenSSH 10.1+ clients print a warning when a connection is not using post-quantum key exchange, controlled by `WarnWeakCrypto`. From 10.6 the server logs the same thing for each incoming connection. Grep `sshd` logs for `not using a post-quantum key exchange` to find the clients still on classical algorithms.

## Verify active sshd config

Run `sudo sshd -T | grep kexalgorithms` on every host to confirm no drop-in file under `/etc/ssh/sshd_config.d/` re-enables classical Diffie-Hellman.

## Host and user keys {warn}

Key exchange protects the session; the keys that authenticate it are separate. OpenSSH 10.6 enabled a hybrid signature type, `ssh-mldsa44-ed25519`, for host keys, user keys and (from 10.6p2) certificate authorities. It was experimental in 10.4 under a different name, and keys made then must be regenerated. Earlier versions have only RSA and elliptic-curve keys. Inventory every host and user key now, move to short-lived SSH certificates so a re-key is one change, and add hybrid keys as your fleet and clients reach 10.6.
