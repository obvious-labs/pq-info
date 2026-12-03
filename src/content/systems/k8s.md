---
order: 8
label: "Kubernetes & Mesh"
pri: "P1"
tone: "warn"
kicker: "Cluster & Service-to-Service Traffic"
title: "Kubernetes, Istio, Envoy & Linkerd"
codeLabel: "Istio 1.27+, Envoy, SPIRE"
seoTitle: "Post-quantum mTLS in Kubernetes, Istio, Envoy and Linkerd"
description: "Hybrid ML-KEM key exchange for service-mesh and control-plane traffic in Istio, Envoy, Linkerd and SPIRE, and how to check both TLS stacks."
---

East-west traffic carries the same credentials and data as north-south traffic, and a mesh makes the key exchange a single setting. The control plane and the mesh sidecars are separate TLS stacks: check both.

Check both the mesh that encrypts pod-to-pod traffic and the control plane (API server, etcd, kubelets), which the notes below cover. The sample is about the mesh: one switch for the whole mesh, the setting on an individual proxy, and the identity system that issues workload certificates.

```yaml title="Istio"
# Istio 1.27+: enforce TLS 1.3 with X25519MLKEM768 mesh-wide (marked experimental).
# Set on istiod; in ambient mode set it on ztunnel as well.
env:
  - name: COMPLIANCE_POLICY
    value: pqc
```

```yaml title="Envoy"
# Envoy 1.40+ includes X25519MLKEM768 in its default curves.
# On 1.33 to 1.39, set it explicitly:
common_tls_context:
  tls_params:
    ecdh_curves: [X25519MLKEM768, X25519, P-256]
```

```hcl title="SPIRE"
# SPIRE 1.14.3+: require X25519MLKEM768. Set it in server.conf and agent.conf.
server {
  experimental { require_pq_kem = true }
}
agent {
  experimental { require_pq_kem = true }
}
```

- The `COMPLIANCE_POLICY` variable goes on the `istiod` deployment. It limits the mesh to TLS 1.3 with the hybrid group, so a workload or gateway that cannot do that stops connecting. Istio marks it experimental: try it outside production first.
- The `tls_params` block is for Envoy that you configure yourself, or for versions before 1.40. It is the same preference list as on the Edge & Proxy TLS page, with classical groups kept as a fallback.
- The SPIRE setting requires the hybrid group on the server's listeners and on the agent's connections to it, and overrides any other TLS version or curve setting. The option is older than 1.14.3, but before that release it used a draft Kyber group. It sits under `experimental`, so expect the name to change.

## Control plane {safe}

Kubernetes 1.33 and later are built with Go 1.24+, so the API server, kubelet and `kubectl` negotiate `X25519MLKEM768` by default. Mixed versions fall back silently: 1.32 was first built with Go 1.23, which only knew a draft Kyber group, so a 1.33 client talking to such an API server uses classical `X25519`. Patch releases change the Go version, so check the build (`kubectl version -o yaml` shows `goVersion` for client and server) before counting the control plane as done.

## Linkerd

Linkerd 2.19+ uses ML-KEM-768 hybrid key exchange by default between meshed pods. Nothing to configure; confirm the version. Consul is opt-in: its post-quantum TLS guide sets the curve list to `X25519MLKEM768`, `X25519` with TLS 1.3.

## Measure it

Envoy 1.39+ can log the negotiated group with `%DOWNSTREAM_TLS_GROUP%` and `%UPSTREAM_TLS_GROUP%`. Add them to the access log format and look for anything other than `X25519MLKEM768`.

## Identity is still classical {warn}

Workload certificates, service-account tokens and cluster CA certificates remain RSA or elliptic-curve. No released version of Istio, Linkerd, SPIRE or cert-manager issues ML-DSA workload certificates yet. Keep workload certificate lifetimes short, which meshes already do, and track each project's release notes.

## Overlay encryption

Cilium's WireGuard and IPsec transparent encryption and Calico's WireGuard encryption document no post-quantum option. Treat it as a classical layer and rely on the mesh or application TLS inside it.
