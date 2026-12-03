// Content data. HTML-valued fields (desc, delta, lead, body) are trusted, authored markup.
import type { Tone } from './types';

export interface CheckItem {
  title: string;
  desc: string;
  cmd: string | null;
  owner: string;
  group: 'hndl' | 'auth' | 'base';
  /** pre-checked for a first-time visitor */
  checked: boolean;
}

export interface Phase {
  id: string;
  title: string;
  tone: Tone;
  note: string;
  items: CheckItem[];
}

export const phases: Phase[] = [
  {
    "id": "phase-a",
    "title": "Phase A · Transit Key Exchange (Days 1–30)",
    "tone": "urgent",
    "note": "Stops Harvest-Now, Decrypt-Later",
    "items": [
      {
        "title": "1. Enable hybrid X25519MLKEM768 on all public CDN zones and edge proxies",
        "desc": "Negotiate IANA group <code>0x11ec</code> on TLS 1.3 across all customer-facing domains and API gateways.",
        "cmd": "openssl s_client -connect yourdomain.com:443 -tls1_3 -groups X25519MLKEM768",
        "owner": "Infra",
        "group": "hndl",
        "checked": true
      },
      {
        "title": "2. Upgrade CDN-to-Origin load balancers (AWS ALB/NLB, GCP, Ingress) to PQ-TLS",
        "desc": "Close the origin gap where traffic between the CDN edge and cloud load balancer falls back to classical <code>X25519</code>.",
        "cmd": "ssl_policy = \"ELBSecurityPolicy-TLS13-1-2-PQ-2025-09\"",
        "owner": "Infra",
        "group": "hndl",
        "checked": false
      },
      {
        "title": "3. Enforce post-quantum KexAlgorithms on all OpenSSH servers and bastions",
        "desc": "Require <code>mlkem768x25519-sha256</code> (OpenSSH 9.9+) or <code>sntrup761x25519-sha512@openssh.com</code> in <code>/etc/ssh/sshd_config</code>.",
        "cmd": "ssh -vvv bastion.yourdomain.com 2>&1 | grep \"kex: algorithm\"",
        "owner": "Infra",
        "group": "hndl",
        "checked": false
      },
      {
        "title": "4. Upgrade backend runtime TLS clients (Go 1.24+, Rustls aws-lc-rs, OpenSSL 3.5+)",
        "desc": "Ensure outbound HTTPS requests and internal database/Redis TLS connections advertise <code>X25519MLKEM768</code>.",
        "cmd": "Remove custom Go CurvePreferences arrays that omit tls.X25519MLKEM768",
        "owner": "Backend",
        "group": "hndl",
        "checked": false
      },
      {
        "title": "5. Mix a 256-bit PresharedKey (or Rosenpass) into WireGuard and IPsec tunnels",
        "desc": "Protect private mesh overlays against passive capture and run PQ-TLS on all traffic inside the tunnel.",
        "cmd": "wg show all preshared-keys",
        "owner": "Infra",
        "group": "hndl",
        "checked": false
      }
    ]
  },
  {
    "id": "phase-b",
    "title": "Phase B · Tokens, Signatures & PKI (Days 15–90)",
    "tone": "warn",
    "note": "Stops Real-Time Token & Binary Forgery",
    "items": [
      {
        "title": "6. Migrate internal same-boundary JWTs from RS256/ES256 to 256-bit HS256 HMAC",
        "desc": "Where the same backend mints and verifies session tokens, switch to symmetric HMAC with strict <code>algorithms: ['HS256']</code> pinning.",
        "cmd": "jwt.verify(token, secret32Bytes, { algorithms: ['HS256'] })",
        "owner": "Backend",
        "group": "auth",
        "checked": true
      },
      {
        "title": "7. Require dual signatures (Ed25519 + ML-DSA-65) on desktop and CLI auto-updaters",
        "desc": "Verify both a classical and a FIPS 204 post-quantum signature before executing any downloaded release binary.",
        "cmd": "ED25519_PUB.verify(manifest) && MLDSA65_PUB.verify(manifest)",
        "owner": "Client",
        "group": "auth",
        "checked": false
      },
      {
        "title": "8. Version webhook signature headers and raise proxy header buffers to 16 KB",
        "desc": "Ensure NGINX/Envoy gateways do not reject 4.4 KB Base64 post-quantum signatures when external tokens cross headers.",
        "cmd": "large_client_header_buffers 4 16k;",
        "owner": "Backend",
        "group": "auth",
        "checked": false
      },
      {
        "title": "9. Automate short-lived ACME TLS leaf certificates and cap OIDC token TTLs to 15m",
        "desc": "Shrink the live forgery exposure window while public CAs roll out Merkle Tree Certificates.",
        "cmd": "ACME renewal <= 30 days · access_token exp - iat <= 900s",
        "owner": "Security",
        "group": "auth",
        "checked": false
      }
    ]
  },
  {
    "id": "phase-c",
    "title": "Phase C · At-Rest Baseline & Continuous CI Gates",
    "tone": "safe",
    "note": "Inventory & Regression Prevention",
    "items": [
      {
        "title": "10. Verify AES-256 at rest, SHA-256+ hashing, and zero static RSA key wrapping",
        "desc": "Confirm disks, S3, and database snapshots use AES-256, and replace any client-side <code>RSA-OAEP</code> DEK wrapping with symmetric KMS.",
        "cmd": "KMS KeySpec = SYMMETRIC_DEFAULT (AES-256-GCM)",
        "owner": "Security",
        "group": "base",
        "checked": true
      },
      {
        "title": "11. Generate an automated Cryptographic Bill of Materials (CBOM) across all repos",
        "desc": "Catalog every TLS config, SSH library, JWT call, and hardcoded elliptic curve across application and IaC repositories.",
        "cmd": "See Section 04 for copy-ready coding-agent CBOM prompts",
        "owner": "Security",
        "group": "base",
        "checked": false
      },
      {
        "title": "12. Enforce a daily CI handshake assertion against production TLS and SSH endpoints",
        "desc": "Fail CI if any public domain drops back to classical <code>0x001d</code> (X25519) or <code>curve25519-sha256</code>.",
        "cmd": "scripts/verify-pqc-handshakes.sh",
        "owner": "Infra",
        "group": "base",
        "checked": false
      }
    ]
  }
];

export const allItems: CheckItem[] = phases.flatMap((p) => p.items);
