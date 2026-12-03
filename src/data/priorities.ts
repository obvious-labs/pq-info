// Content data. HTML-valued fields (desc, delta, lead, body) are trusted, authored markup.
import type { Tone } from './types';

export interface Priority {
  role: 'Infra' | 'Backend' | 'Client' | 'Security';
  pri: string;
  tone: Tone;
  title: string;
  desc: string;
  delta: string;
  meta: string;
  link: { sys: string; label: string };
}

export const priorities: Priority[] = [
  {
    "role": "Infra",
    "pri": "P0",
    "tone": "urgent",
    "title": "Edge CDN & Origin Load Balancer TLS Key Exchange",
    "desc": "Enable hybrid post-quantum key agreement on public domains and origin cloud load balancers (AWS ALB, GCP, NGINX/Envoy). Close the CDN-to-origin public internet gap.",
    "delta": "ECDHE X25519 → <code>X25519MLKEM768</code> (0x11ec)",
    "meta": "Infra · Config Toggle",
    "link": {
      "sys": "tls",
      "label": "TLS blueprint →"
    }
  },
  {
    "role": "Infra",
    "pri": "P0",
    "tone": "urgent",
    "title": "OpenSSH Bastions, Production Hosts & CI Runners",
    "desc": "Pin post-quantum hybrid key exchange in <code>sshd_config</code> across bastions, production hosts, and CI runners.",
    "delta": "curve25519-sha256 → <code>mlkem768x25519-sha256</code>",
    "meta": "Infra · 1-Line Config",
    "link": {
      "sys": "ssh",
      "label": "SSH blueprint →"
    }
  },
  {
    "role": "Backend",
    "pri": "P1",
    "tone": "warn",
    "title": "Outbound Application Runtimes & Database Wire TLS",
    "desc": "Upgrade service runtimes so outbound HTTPS requests (Stripe, LLM APIs, AWS KMS) and Postgres/Redis connections offer <code>X25519MLKEM768</code> in their <code>ClientHello</code>.",
    "delta": "Go 1.24+ · Rustls (aws-lc-rs) · OpenSSL 3.5+",
    "meta": "Backend · Base Images",
    "link": {
      "sys": "runtimes",
      "label": "Runtime guide →"
    }
  },
  {
    "role": "Backend",
    "pri": "P1",
    "tone": "warn",
    "title": "Internal Same-Boundary JWTs & Signed URLs",
    "desc": "Where your backend both issues and verifies tokens, replace <code>RS256</code> / <code>ES256</code> with 256-bit <code>HS256</code> HMAC. Removes public keys and avoids 4.4 KB post-quantum signature headers.",
    "delta": "RS256 / ES256 → <code>HS256</code> (256-bit secret)",
    "meta": "Backend · Code Change",
    "link": {
      "sys": "jwt",
      "label": "JWT blueprint →"
    }
  },
  {
    "role": "Infra",
    "pri": "P2",
    "tone": null,
    "title": "WireGuard Mesh Overlays & Site-to-Site IPsec",
    "desc": "Standard WireGuard uses classical Curve25519. Mix a 256-bit <code>PresharedKey</code> rotated via Rosenpass, and enforce PQ-TLS inside the tunnel.",
    "delta": "Curve25519 Noise → <code>PSK + Rosenpass ML-KEM</code>",
    "meta": "Infra · Mesh Config",
    "link": {
      "sys": "vpns",
      "label": "VPN blueprint →"
    }
  },
  {
    "role": "Client",
    "pri": "P3",
    "tone": null,
    "title": "Desktop/CLI Auto-Updaters & Container Signing",
    "desc": "Require dual signature verification (classical <code>Ed25519</code> + post-quantum <code>ML-DSA-65</code>) in update manifests before executing downloaded binaries.",
    "delta": "Ed25519 → <code>Ed25519 + ML-DSA-65</code> (Composite)",
    "meta": "Client · Release Pipeline",
    "link": {
      "sys": "signing",
      "label": "Updater spec →"
    }
  },
  {
    "role": "Security",
    "pri": "P4",
    "tone": "safe",
    "title": "Short-Lived WebPKI Certs, Internal mTLS & Storage Audit",
    "desc": "Automate 7-day ACME leaf certificates while browsers adopt Merkle Tree Certificates. TLS 1.3 certificates authenticate live handshakes; they do not encrypt recorded traffic.",
    "delta": "7-Day ACME · Internal <code>ML-DSA-65</code> mTLS · <code>AES-256</code>",
    "meta": "Security · PKI Hygiene",
    "link": {
      "sys": "pki",
      "label": "PKI blueprint →"
    }
  }
];
