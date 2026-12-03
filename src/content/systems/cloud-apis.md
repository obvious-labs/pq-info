---
order: 5
label: "Cloud APIs & SDKs"
pri: "P1"
tone: "warn"
kicker: "Calls to Your Cloud Provider"
title: "AWS Service Endpoints & SDK Clients"
codeLabel: "AWS SDK for Java v2, and verifying with CloudTrail"
seoTitle: "Post-quantum TLS for AWS SDKs, KMS and S3"
description: "Which AWS endpoints accept hybrid ML-KEM key exchange, which SDKs offer it by default, and a CloudTrail filter that finds callers still on classical TLS."
---

Every call to KMS, Secrets Manager or S3 carries keys, secrets or data. AWS serves hybrid key exchange on these endpoints; whether a call uses it depends on the SDK and the TLS library underneath it.

This is the App Runtimes page applied to one destination: your cloud provider's API. The endpoints already accept hybrid key exchange. The work is on your side, getting the SDK to offer it and then using the provider's audit log to prove it did. The sample covers each: a client setting, a log filter, and an operating system setting for SDKs that use the system OpenSSL.

```java title="AWS SDK for Java v2"
// The CRT HTTP client (aws-crt-client 2.30.22+).
// From 2.35.11 it prefers post-quantum TLS by default.
SdkAsyncHttpClient http = AwsCrtAsyncHttpClient.builder()
    .postQuantumTlsEnabled(true)
    .build();
KmsAsyncClient kms = KmsAsyncClient.builder().httpClient(http).build();
```

```text title="CloudWatch Logs filter"
# KMS calls from your own code that did NOT use ML-KEM
{ ($.eventSource = "kms.amazonaws.com") && ($.userIdentity.invokedBy NOT EXISTS)
  && (($.tlsDetails.keyExchange != "*MLKEM*") || ($.tlsDetails.keyExchange NOT EXISTS)) }
```

```sh title="Amazon Linux"
# Amazon Linux 2023.12+: let the system OpenSSL offer the hybrid group
sudo update-crypto-policies --set DEFAULT:PQ
```

- The Java lines swap the SDK's default HTTP client for the CRT client and turn post-quantum TLS on, then pass that client to the KMS client. From 2.35.11 the flag is already the default; setting it states the intent and covers older versions.
- The CloudWatch Logs filter matches CloudTrail events where the call went to KMS, it came from your code and not from an AWS service acting for you (`invokedBy` is absent), and the recorded key exchange does not contain `MLKEM`. Every match is a caller to fix. An empty result is the goal.
- `update-crypto-policies` changes the system-wide policy on Amazon Linux so that anything using the system OpenSSL, such as the Python SDK, offers the hybrid group. It affects every process on the host.

## Which endpoints {safe}

KMS, ACM, Secrets Manager, STS, IAM and S3 accept hybrid key exchange on standard and FIPS endpoints. DynamoDB does on standard endpoints. For SQS and ElastiCache it covers the control-plane API only. Google's `*.googleapis.com` endpoints also offer it.

## Which SDKs {warn}

On by default: Go (1.24+), Rust (crates published after August 2025), Node.js (22.20+ or 24.5+), Kotlin on Linux, and the AWS CLI v2 on Linux (2.34.54+). Python, Ruby, PHP and .NET follow the system OpenSSL, so they need 3.5+. The Java default client follows the JDK (27, or 25.0.5 and later), or use the CRT client above. C++ needs the CRT client built in. On macOS and Windows the result depends on the operating system's TLS library.

## Verify with CloudTrail

CloudTrail records `tlsDetails.keyExchange` for each API call, for example `X25519MLKEM768`. The filter above finds your own callers that are still classical; run it before and after each runtime upgrade.

## Post-quantum keys in cloud KMS

Google Cloud KMS offers ML-KEM, the X-Wing hybrid KEM, ML-DSA and SLH-DSA keys at the software protection level. Azure Key Vault and Managed HSM list no post-quantum key types yet. For wrapping your own data keys, a symmetric KMS key remains the simplest post-quantum-safe choice on every provider.
