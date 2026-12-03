export interface CodeSample {
  label: string;
  code: string;
}

export interface AgentPrompt extends CodeSample {
  title: string;
  desc: string;
  copy: string;
}

export const probes: CodeSample[] = [
  {
    "label": "1. Probe Public HTTPS & Origin ALB",
    "code": "openssl s_client -connect api.yourdomain.com:443 -tls1_3 \\\n  -groups X25519MLKEM768:X25519 </dev/null 2>/dev/null \\\n  | grep -E \"Negotiated TLS1.3 group|Server Temp Key\"\n\n# Pass: Negotiated TLS1.3 group: X25519MLKEM768\n# Fail: Server Temp Key: X25519, 253 bits"
  },
  {
    "label": "2. Probe Production SSH Bastions",
    "code": "ssh -vvv -o BatchMode=yes -o ConnectTimeout=5 \\\n  bastion.yourdomain.com 2>&1 | grep \"kex: algorithm:\"\n\n# Pass: kex: algorithm: mlkem768x25519-sha256\n# Fail: kex: algorithm: curve25519-sha256"
  }
];

export const prompts: AgentPrompt[] = [
  {
    "title": "01 · Repository cryptographic inventory",
    "desc": "Locates every TLS config, SSH client, JWT verifier, and key-wrapping call across your application monorepo.",
    "label": "Paste into coding agent in application repo",
    "copy": "Copy Prompt",
    "code": "Build a Cryptographic Bill of Materials (CBOM) for this repository to assess our Post-Quantum Cryptography readiness. Inspect actual source files, lockfiles, and Dockerfiles:\n\n1. TLS & Runtimes: Check our Go version (go.mod), Rust TLS crates (Cargo.lock), and container base images (OpenSSL version). Flag any TLS config that hardcodes classical curves (`CurvePreferences`, `ecdhCurve`, `ssl_ecdh_curve`) and blocks `X25519MLKEM768`.\n2. JWTs & Sessions: Find every JWT sign/verify call (`jsonwebtoken`, `jose`, `golang-jwt`, `PyJWT`) and custom signature check. Record the algorithm (`RS256`, `ES256`, `EdDSA`, `HS256`) and whether the issuer and verifier share the same trust boundary.\n3. SSH Clients: Find programmatic SSH usage (`x/crypto/ssh`, `paramiko`, `ssh2`, `russh`) and check supported `KexAlgorithms`.\n4. Key Wrapping & At-Rest: Find all KMS calls and envelope encryption; flag any static `RSA-OAEP` or `RSAES_PKCS1_V1_5` wrapping.\n\nOutput a markdown table: [File:Line] | [Component] | [Current Primitive] | [Exposure: HNDL vs Live Forgery vs Safe] | [Exact Fix]."
  },
  {
    "title": "02 · Terraform, ingress, and SSH config audit",
    "desc": "Audits cloud load balancers, CDN origin hops, ingress controllers, and bastion configs for classical key-exchange gaps.",
    "label": "Paste into coding agent in infrastructure / IaC repo",
    "copy": "Copy Prompt",
    "code": "Audit all Terraform (`.tf`), Helm charts, Kubernetes manifests, and server provisioning scripts in this repo for Post-Quantum Key Exchange:\n\n1. Cloud Load Balancers: Find every `aws_lb_listener`, `aws_alb_listener`, or GCP/Azure SSL policy. Flag any listener not using a PQ TLS 1.3 policy (`ELBSecurityPolicy-TLS13-1-2-PQ-2025-09`).\n2. Ingress & CDN Origin: Inspect NGINX/Envoy/Istio configs and Cloudflare origin settings for missing `X25519MLKEM768` key exchange.\n3. OpenSSH: Inspect all `sshd_config` templates and cloud-init scripts; ensure `KexAlgorithms` prioritizes `mlkem768x25519-sha256,sntrup761x25519-sha512@openssh.com`.\n4. Produce a P0-P3 patch plan with exact file diffs."
  },
  {
    "title": "03 · Internal JWTs and updater signatures",
    "desc": "Migrates internal tokens away from asymmetric public keys and designs composite `Ed25519 + ML-DSA-65` release verification.",
    "label": "Paste into coding agent for auth & release pipelines",
    "copy": "Copy Prompt",
    "code": "Audit all token authentication and binary update verification flows in this codebase:\n\n1. Same-Boundary JWTs: Find every JWT or signed cookie where our backend is both issuer and verifier. Draft a zero-downtime migration from `RS256`/`ES256`/`EdDSA` to 256-bit `HS256` HMAC with strict `algorithms: ['HS256']` verification.\n2. Auto-Updaters: Inspect our desktop/CLI self-updater verification logic and design a dual-signature check requiring BOTH classical `Ed25519` and NIST FIPS 204 `ML-DSA-65` signatures to pass before executing an update."
  }
];
