---
phase: "b"
order: 7
title: "Log the negotiated group and track the share of hybrid handshakes"
owner: "Infra"
group: "hndl"
core: false
---

Enabling a group protects only the connections that negotiate it. Measure coverage per hostname and chase the clients that still fall back to classical.

```
log_format pq '$remote_addr $ssl_protocol $ssl_curve';
```
