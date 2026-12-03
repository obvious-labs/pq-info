---
order: 6
label: "Databases & Caches"
pri: "P1"
tone: "warn"
kicker: "Data Stores & Envelope Encryption"
title: "PostgreSQL, MySQL, Redis & Managed Databases"
codeLabel: "postgresql.conf (18+), redis.conf (8.12+), MySQL 26.7+"
---

AES-256 disk volumes and database snapshots do not need re-encryption. Focus on the TLS handshake of every database, cache and queue connection.

Database connections are internal and long-lived, and they are often left out of TLS reviews, although they carry credentials and every row you read. The setting is on the server. Clients follow once their TLS library offers the hybrid group, which is the App Runtimes page. Each block below is a different server: use the one you run.

```ini title="PostgreSQL"
# postgresql.conf, PostgreSQL 18+ with OpenSSL 3.5+. The default is
# X25519:prime256v1, so the hybrid group is NOT offered until you set this.
ssl = on
ssl_min_protocol_version = 'TLSv1.3'
ssl_groups = 'X25519MLKEM768:X25519:prime256v1'
```

```text title="Redis"
# redis.conf, Redis 8.12+ (earlier versions and Valkey use the OpenSSL defaults)
tls-groups X25519MLKEM768:X25519:prime256v1
```

```sql title="MySQL"
-- MySQL 26.7+ with OpenSSL 3.5+
SET GLOBAL tls_kex = 'X25519MLKEM768:secp256r1';
```

```sh title="Verify"
# Check any of them from a client machine
openssl s_client -connect db.internal:5432 -starttls postgres \
  -groups X25519MLKEM768 </dev/null 2>/dev/null | grep "Negotiated TLS1.3 group"
```

- For PostgreSQL, `ssl = on` enables TLS. `ssl_min_protocol_version` requires TLS 1.3, the only version with hybrid groups, and refuses older drivers, so check your clients first. `ssl_groups` is the preference list, hybrid first. A reload applies them.
- The Redis line is the same list in `redis.conf`.
- `SET GLOBAL` in MySQL lasts until the next restart. Use `SET PERSIST` to keep it.
- The `openssl s_client` command connects the way a PostgreSQL driver does (`-starttls postgres`) and offers only the hybrid group. A printed `Negotiated TLS1.3 group` line means the server supports it, and no output means the handshake failed. Change the port and the `-starttls` option for other databases.

## PostgreSQL 17 and earlier {warn}

`ssl_groups` is new in PostgreSQL 18. Earlier versions have `ssl_ecdh_curve`, which takes a single curve and cannot select a hybrid group. The client library has no setting of its own and follows OpenSSL. PgBouncer accepts only a single named curve on its client side, so a pooler in the path can be the classical hop.

## AWS RDS and Aurora

RDS and Aurora PostgreSQL 18+: set the `ssl_groups` parameter (dynamic, no reboot); the default is classical. Aurora MySQL 8.4.8+ negotiates hybrid groups automatically; check with `SHOW STATUS LIKE 'Aurora_ssl_named_group';`. RDS for MySQL 8.4.11+ and RDS for MariaDB 12.3.3+ support them. ElastiCache nodes have no documented support: only its control-plane API does.

## Other managed services

Google Cloud SQL and Memorystore, Azure SQL, and the smaller managed Postgres and Redis vendors publish nothing on hybrid key exchange as of December 2026. Probe the endpoint with the command above and ask the vendor for a date if it is still classical.

## MariaDB, MongoDB and Valkey

None has a setting for TLS groups; each uses the defaults of the TLS library it is linked against. Running them on OpenSSL 3.5+ is what enables the hybrid group. Confirm with a probe.

## Keys and backups

Database dumps and field-level encryption often use public-key wrapping. That is covered in the Secrets & Backups blueprint.
