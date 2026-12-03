// Content data. HTML-valued fields (desc, delta, lead, body) are trusted, authored markup.
import type { Tone } from './types';

export interface SystemNote {
  heading: string;
  tone: Tone;
  body: string;
}

export interface SystemBlueprint {
  id: string;
  num: string;
  label: string;
  pri: string;
  tone: Tone;
  kicker: string;
  kickerTone: Tone;
  title: string;
  lead: string;
  code: { label: string; text: string };
  notes: SystemNote[];
}

export const systems: SystemBlueprint[] = [
  {
    "id": "tls",
    "num": "01",
    "label": "Edge & ALB TLS",
    "pri": "P0",
    "tone": "urgent",
    "kicker": "P0 · Network Ingress & Origin Hop",
    "kickerTone": "urgent",
    "title": "Edge CDN & Load Balancer TLS (`X25519MLKEM768`)",
    "lead": "Hybrid key exchange combines classical <code>X25519</code> and NIST FIPS 203 <code>ML-KEM-768</code> inside the TLS 1.3 key schedule (codepoint <code>0x11ec</code>). Handshake size grows by ~1.2 KB and remains backward-compatible with older clients.",
    "code": {
      "label": "nginx.conf (OpenSSL 3.5+) & AWS ALB Terraform",
      "text": "# NGINX / Ingress Controller\nssl_protocols TLSv1.3;\nssl_ecdh_curve X25519MLKEM768:X25519:secp256r1;\n\n# AWS Application Load Balancer (closes CDN-to-Origin gap)\nresource \"aws_lb_listener\" \"https\" {\n  port            = 443\n  protocol        = \"HTTPS\"\n  ssl_policy      = \"ELBSecurityPolicy-TLS13-1-2-PQ-2025-09\"\n  certificate_arn = aws_acm_certificate.default.arn\n}"
    },
    "notes": [
      {
        "heading": "CDN-to-origin traffic",
        "tone": "urgent",
        "body": "Enabling PQ-TLS at Cloudflare only protects the browser-to-CDN leg. Unless your AWS ALB or origin ingress also enables <code>X25519MLKEM768</code>, traffic between the CDN and your cloud VPC crosses public peering links over classical <code>X25519</code>."
      },
      {
        "heading": "Classical certificates in TLS 1.3",
        "tone": "safe",
        "body": "In TLS 1.3, the certificate signs the live handshake transcript; it does not encrypt the session key. Pairing <code>X25519MLKEM768</code> with an existing ECDSA certificate protects recorded traffic."
      }
    ]
  },
  {
    "id": "ssh",
    "num": "02",
    "label": "OpenSSH",
    "pri": "P0",
    "tone": "urgent",
    "kicker": "P0 · Administrative Access",
    "kickerTone": "urgent",
    "title": "OpenSSH Bastions, Servers & Automation",
    "lead": "OpenSSH 9.9+ defaults to NIST <code>mlkem768x25519-sha256</code> (and 9.0+ supports <code>sntrup761x25519-sha512@openssh.com</code>), but CIS/STIG hardening templates routinely overwrite <code>KexAlgorithms</code> with classical curves.",
    "code": {
      "label": "/etc/ssh/sshd_config",
      "text": "# Enforce hybrid post-quantum key exchange only\nKexAlgorithms mlkem768x25519-sha256,sntrup761x25519-sha512@openssh.com\n\n# 256-bit symmetric ciphers (already post-quantum safe)\nCiphers chacha20-poly1305@openssh.com,aes256-gcm@openssh.com\nMACs hmac-sha2-512-etm@openssh.com,hmac-sha2-256-etm@openssh.com"
    },
    "notes": [
      {
        "heading": "Go and Python SSH clients",
        "tone": "warn",
        "body": "Before removing <code>curve25519-sha256</code>, verify CI workers using <code>golang.org/x/crypto/ssh</code> or Python Paramiko have been updated to releases supporting <code>mlkem768x25519-sha256</code>."
      },
      {
        "heading": "Verify active sshd config",
        "tone": null,
        "body": "Run <code>sudo sshd -T | grep kexalgorithms</code> on every host to confirm no drop-in file under <code>/etc/ssh/sshd_config.d/</code> re-enables classical Diffie-Hellman."
      }
    ]
  },
  {
    "id": "jwt",
    "num": "03",
    "label": "JWTs & Auth",
    "pri": "P1",
    "tone": "warn",
    "kicker": "P1 · Application Authentication",
    "kickerTone": "warn",
    "title": "JWTs, Sessions & Webhooks (`RS256` → `HS256`)",
    "lead": "An <code>ML-DSA-65</code> signature is 3,309 bytes raw (~4.4 KB Base64), breaking 4 KB cookie and 8 KB HTTP header limits. For tokens issued and verified inside your own backend boundary, switch to 256-bit <code>HS256</code> HMAC.",
    "code": {
      "label": "Same-Boundary JWT Verification (TypeScript / Node)",
      "text": "const HMAC_SECRET = Buffer.from(process.env.JWT_HMAC_256_HEX!, 'hex'); // 32 bytes\n\nexport function signSession(payload: object): string {\n  return jwt.sign(payload, HMAC_SECRET, {\n    algorithm: 'HS256',\n    expiresIn: '15m'\n  });\n}\n\nexport function verifySession(token: string) {\n  // Pin algorithms: ['HS256'] to block alg:none and RSA key-confusion attacks\n  return jwt.verify(token, HMAC_SECRET, { algorithms: ['HS256'] });\n}"
    },
    "notes": [
      {
        "heading": "Internal HMAC properties",
        "tone": "safe",
        "body": "Symmetric 256-bit HMAC exposes no public key in JWKS to invert, adds only 32 bytes to the token, verifies in sub-microsecond time, and is immune to Shor's algorithm."
      },
      {
        "heading": "External OIDC (Okta / Google / Entra)",
        "tone": null,
        "body": "Where third-party public keys are required, cap external ID token lifetimes to 15 minutes and exchange them immediately for an internal <code>HS256</code> session cookie."
      }
    ]
  },
  {
    "id": "runtimes",
    "num": "04",
    "label": "App Runtimes",
    "pri": "P1",
    "tone": "warn",
    "kicker": "P1 · Service Egress",
    "kickerTone": "warn",
    "title": "Go, Rust, Node.js & Python Outbound TLS",
    "lead": "Ensure your application containers offer <code>X25519MLKEM768</code> when acting as TLS clients calling external APIs (LLM providers, Stripe, AWS S3/KMS) or internal microservices.",
    "code": {
      "label": "Go 1.24+, Rustls 0.23+, and OpenSSL 3.5+",
      "text": "// Go 1.24+: X25519MLKEM768 is enabled by default unless CurvePreferences is overridden\ntlsCfg := &tls.Config{\n    MinVersion: tls.VersionTLS13,\n    CurvePreferences: []tls.CurveID{tls.X25519MLKEM768, tls.X25519},\n}\n\n// Rust: Cargo.toml -> rustls = { version = \"0.23\", features = [\"aws-lc-rs\", \"prefer-post-quantum\"] }\n\n# Node / Python / JVM containers (/etc/ssl/openssl.cnf on OpenSSL 3.5+)\nMinProtocol = TLSv1.3\nGroups = X25519MLKEM768:X25519:P-256"
    },
    "notes": []
  },
  {
    "id": "databases",
    "num": "05",
    "label": "Databases & KMS",
    "pri": "P1",
    "tone": "warn",
    "kicker": "P1 · Data Stores & Envelope Encryption",
    "kickerTone": "warn",
    "title": "PostgreSQL, Redis, S3 & Cloud KMS",
    "lead": "AES-256 disk volumes and database snapshots require zero re-encryption. Focus on database wire TLS handshakes and eliminating client-side static RSA envelope key wrapping.",
    "code": {
      "label": "postgresql.conf (PostgreSQL 17+ / OpenSSL 3.5+)",
      "text": "ssl = on\nssl_min_protocol_version = 'TLSv1.3'\nssl_groups = 'X25519MLKEM768:X25519:prime256v1'"
    },
    "notes": []
  },
  {
    "id": "vpns",
    "num": "06",
    "label": "WireGuard & VPN",
    "pri": "P2",
    "tone": null,
    "kicker": "P2 · Private Networks",
    "kickerTone": null,
    "title": "WireGuard Mesh Overlays & IPsec",
    "lead": "WireGuard's <code>Noise_IKpsk2</code> handshake includes a 256-bit <code>PresharedKey</code> slot specifically designed to add post-quantum resistance on top of Curve25519.",
    "code": {
      "label": "WireGuard PQ Pre-Shared Key / Rosenpass",
      "text": "wg genpsk > /etc/wireguard/pq.psk\n# In /etc/wireguard/wg0.conf under [Peer]:\nPresharedKey = /etc/wireguard/pq.psk"
    },
    "notes": []
  },
  {
    "id": "signing",
    "num": "07",
    "label": "Auto-Updaters",
    "pri": "P3",
    "tone": null,
    "kicker": "P3 · Software Supply Chain",
    "kickerTone": null,
    "title": "Auto-Updaters & Binary Signing (`Ed25519 + ML-DSA-65`)",
    "lead": "Protect desktop apps (Tauri, Electron) and CLI self-updaters against real-time signature forgery by requiring both classical <code>Ed25519</code> and FIPS 204 <code>ML-DSA-65</code> signatures to pass.",
    "code": {
      "label": "Composite Updater Verification (Rust)",
      "text": "pub fn verify_update_manifest(payload: &[u8], sigs: &Sigs) -> Result<(), Error> {\n    ED25519_ROOT.verify_strict(payload, &sigs.ed25519)?;\n    MLDSA65_ROOT.verify(payload, &sigs.mldsa65)?;\n    Ok(())\n}"
    },
    "notes": []
  },
  {
    "id": "pki",
    "num": "08",
    "label": "X.509 PKI & mTLS",
    "pri": "P4",
    "tone": "safe",
    "kicker": "P4 · Certificates",
    "kickerTone": "safe",
    "title": "Internal mTLS and public certificates",
    "lead": "Use <code>ML-DSA-65</code> certificates today for internal service-mesh mTLS where you control both trust stores. For public browsers, keep ECDSA leaf certificates paired with <code>X25519MLKEM768</code> key exchange and 7-day ACME renewal.",
    "code": {
      "label": "Internal ML-DSA-65 Root CA (OpenSSL 3.5+)",
      "text": "openssl req -x509 -new -newkey mldsa65 -keyout internal-ca.key -out internal-ca.crt \\\n  -nodes -subj \"/CN=Internal Post-Quantum mTLS CA\" -days 365"
    },
    "notes": []
  }
];
