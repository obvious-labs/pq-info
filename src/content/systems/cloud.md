---
order: 2
label: "Cloud LBs & CDNs"
pri: "P0"
tone: "urgent"
kicker: "Managed Ingress"
title: "Cloud Load Balancers & CDNs"
codeLabel: "AWS, Google Cloud, Azure, Akamai, Cloudflare"
seoTitle: "Post-quantum TLS on AWS ALB, CloudFront, GCP, Azure and Cloudflare"
description: "Which cloud load balancers and CDNs offer hybrid ML-KEM key exchange, which need a policy, and where the hop to your origin stays classical."
---

Managed front ends differ on whether hybrid key exchange is on without you asking, and on whether it covers the hop from the provider to your origin. Check both for every provider in the path.

Use this page when a provider terminates TLS for you. Nothing here changes your application: every entry is a setting on a load balancer or CDN. There is one block per provider, and its comment says whether hybrid key exchange is already on or has to be requested.

```hcl title="AWS ALB / NLB"
# Opt-in. The console defaults to this policy, but the CLI,
# CloudFormation and CDK still default to ELBSecurityPolicy-2016-08.
resource "aws_lb_listener" "https" {
  port            = 443
  protocol        = "HTTPS"
  ssl_policy      = "ELBSecurityPolicy-TLS13-1-2-Res-PQ-2025-09"
  certificate_arn = aws_acm_certificate.default.arn
}
```

```text title="AWS API Gateway"
# REST APIs only, opt-in.
security policy   SecurityPolicy_TLS13_1_2_PQ_2025_09
endpoint access   BASIC first, then STRICT
```

```text title="AWS CloudFront"
# On by default for viewers on every security policy. Nothing to set.
```

```sh title="Google Cloud"
# On by default for load balancers since October 2026.
# To make it explicit on an SSL policy:
gcloud compute ssl-policies update SSL_POLICY_NAME --post-quantum-key-exchange ENABLED
```

```text title="Azure Front Door"
# Standard/Premium: on by default.
# Per custom domain:
TLS key exchange policy = Standard, Enhanced or Custom
```

```text title="Akamai"
# Client-to-edge: on by default on Enhanced TLS.
# The origin leg is opt-in: add the behavior
Post Quantum Cryptography (PQC) to Origin
```

```text title="Cloudflare"
# Visitor leg on by default; origin leg automatic when the origin supports it.
# To require it:
SSL/TLS > Overview > Compliance requirements = Post-quantum hybrid
```

- The Terraform block is an ordinary HTTPS listener. The only line that matters is `ssl_policy`: this policy offers the hybrid group on TLS 1.3 and keeps TLS 1.2 for older clients. Set it wherever listeners are created outside the console, since those paths still default to the 2016 policy.
- API Gateway takes a security policy and an endpoint access mode. Start with `BASIC` and move to `STRICT` once you have confirmed that clients still connect.
- The `gcloud` command does not change behaviour on a load balancer where the feature is already on. It records the setting on the SSL policy, so it shows up in configuration review and cannot drift.
- The Azure, Akamai and Cloudflare entries are console settings, written as comments. Two of them concern the origin leg: Akamai's is off until you add the behavior, and Cloudflare's only takes effect when your origin offers the hybrid group, which is the Edge & Proxy TLS page.

## The origin hop is the usual gap {urgent}

As of December 2026: CloudFront does not yet use hybrid key exchange to origins. Google Cloud load balancers support it on the frontend only. Azure Front Door's policy covers client-to-edge only. API Gateway integrations use TLS 1.2. For those hops, keep the origin on a private path or accept and track the gap. Cloudflare and Akamai can both negotiate the hybrid group with an origin that offers it. Few origins do: [Cloudflare Radar](https://radar.cloudflare.com/post-quantum) reported for the week to 3 December 2026 that 72.7% of human HTTPS requests reaching Cloudflare used post-quantum key exchange, while 29.5% of the customer origin servers it scanned supported `X25519MLKEM768`.

## Not on by default {warn}

AWS ALB and NLB created from infrastructure-as-code, and API Gateway REST APIs, stay classical until you set the policy. API Gateway HTTP and WebSocket APIs have no post-quantum policy. Azure Application Gateway documents no post-quantum option. AWS Classic Load Balancers have no plan for one: migrate off them.

## Verify from the provider's logs

ALB connection logs and NLB access logs record the negotiated key exchange. Cloudflare Logpush exposes `ClientTLSKeyExchangeGroup`. For the origin leg, probe the origin address directly; public checkers only see the edge.

## FIPS and CNSA 2.0 variants

AWS has FIPS equivalents such as `ELBSecurityPolicy-TLS13-1-2-Res-FIPS-PQ-2025-09`, and separate CNSA 2.0 policies that use `ML-KEM-1024`. Pick those only if a compliance regime requires them.

## Other platforms

Vercel and Fastly enable hybrid key exchange for visitors automatically. If your platform's documentation does not mention it, test with the probe in the Audit chapter and ask.
