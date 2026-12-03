---
order: 6
label: "Databases & Caches"
pri: "P1"
tone: "warn"
kicker: "Data Stores & Envelope Encryption"
title: "PostgreSQL, MySQL, Redis & Managed Databases"
codeLabel: "postgresql.conf (18+), redis.conf (8.12+), MySQL 26.7+"
seoTitle: "Post-quantum TLS for PostgreSQL, MySQL, Redis and RDS"
description: "Configure hybrid ML-KEM key exchange on PostgreSQL 18, MySQL, Redis, RDS and Aurora, and probe database connections with openssl."
---

AES-256 disk volumes and database snapshots do not need re-encryption. Focus on the TLS handshake of every database, cache and queue connection.

Database connections are internal and long-lived, and they are often left out of TLS reviews, although they carry credentials and every row you read. The setting is on the server. Clients follow once their TLS library offers the hybrid group, which is the App Runtimes page. Each block below is a different server: use the one you run.

```ini title="PostgreSQL"
# postgresql.conf, PostgreSQL 18+ with OpenSSL 3.5+. The default is
# X25519:prime256v1, so the hybrid group is NOT offered until you set this.
ssl = on
ssl_min_protocol_version = 'TLSv1.3'
ssl_groups = 'X25519MLKEM768/X25519:prime256v1'
```

```text title="Redis"
# redis.conf, Redis 8.12+ (earlier versions and Valkey use the OpenSSL defaults)
tls-groups X25519MLKEM768/X25519:prime256v1
```

```sql title="MySQL"
-- MySQL 26.7+ with OpenSSL 3.5+. The default (an empty string) already
-- includes the hybrid group; set it only to pin the list.
SET GLOBAL tls_kex = 'X25519MLKEM768:secp256r1';

-- What the current connection negotiated
SHOW STATUS LIKE 'Tls_key_exchange_algorithm';
```

```sh title="Verify"
# Check any of them from a client machine
openssl s_client -connect db.internal:5432 -starttls postgres \
  -groups X25519MLKEM768 </dev/null 2>/dev/null | grep "Negotiated TLS1.3 group"
# Pass: Negotiated TLS1.3 group: X25519MLKEM768
# Fail: Negotiated TLS1.3 group: <NULL>
```

- For PostgreSQL, `ssl = on` enables TLS. `ssl_min_protocol_version` requires TLS 1.3, the only version with hybrid groups, and refuses older drivers, so check your clients first. `ssl_groups` is handed to OpenSSL: the `/` puts the hybrid group in a tier of its own, so the server uses it whenever the client supports it. A reload applies them.
- The Redis line is the same list in `redis.conf`.
- MySQL validates the names itself: they are case-sensitive, colon-separated, and OpenSSL aliases are not accepted. `SET GLOBAL` lasts until the next restart, so also set it in the option file. The status variable shows what your own session negotiated.
- The `openssl s_client` command connects the way a PostgreSQL driver does (`-starttls postgres`) and offers only the hybrid group. The line names the hybrid group when the server supports it and reads `<NULL>` when the handshake failed. Change the port and the `-starttls` option for other databases.

## PostgreSQL 17 and earlier {warn}

`ssl_groups` is new in PostgreSQL 18. Earlier versions have `ssl_ecdh_curve`, which takes a single curve and cannot select a hybrid group. The client library has no setting of its own and follows OpenSSL. PgBouncer accepts only a single named curve on its client side, so a pooler in the path can be the classical hop.

## AWS RDS and Aurora

RDS and Aurora PostgreSQL 18+: set the `ssl_groups` parameter (dynamic, no reboot); the default is classical. Aurora MySQL 8.4.8+ negotiates hybrid groups automatically; check with `SHOW STATUS LIKE 'Aurora_ssl_named_group';`. RDS for MySQL 8.4.11+, RDS for MariaDB 12.3.3+ and DocumentDB 8.0.3+ support them. ElastiCache nodes have no documented support: only its control-plane API does.

## Other managed services

Google Cloud SQL and Memorystore, Azure SQL, and the smaller managed Postgres and Redis vendors publish nothing on hybrid key exchange as of December 2026. Probe the endpoint with the command above and ask the vendor for a date if it is still classical.

## MariaDB, MongoDB and Valkey

None has a setting for TLS groups; each uses the defaults of the TLS library it is linked against. MariaDB documents that it negotiates `X25519MLKEM768` automatically when linked against OpenSSL 3.5 or later. Valkey has an open request for a `tls-groups` setting, and MongoDB documents nothing. Running them on OpenSSL 3.5+ is what enables the hybrid group. Confirm with a probe.

## Kafka, Elasticsearch and other JVM services

Kafka, Elasticsearch, OpenSearch and Cassandra use the Java TLS stack and have no setting of their own, so they offer the hybrid group when they run on a JDK that does (27, or 25.0.5 and later). Check which JDK your version supports and bundles before planning the upgrade.

## Keys and backups

Database dumps and field-level encryption often use public-key wrapping. That is covered in the Secrets & Backups blueprint.
