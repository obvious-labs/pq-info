<script lang="ts">
  // Backed by functions/api/ssl-check.js (Cloudflare Pages Function proxying SSL Labs).

  interface Endpoint {
    ip?: string;
    pq: string[];
    classical?: string[];
    grade?: string;
    tls?: string[];
    note?: string;
  }
  interface Cert {
    issuedBy?: string;
    validTo?: string;
    daysLeft?: number | null;
    keyAlg?: string;
    keySize?: string | number;
    sigAlg?: string;
  }
  interface Result {
    status: 'ready';
    domain: string;
    pq: boolean;
    pqGroups: string[];
    pqPartial?: boolean;
    cert?: Cert;
    endpoints: Endpoint[];
  }

  const HOST_RE = /^[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)*\.[a-z]{2,}$/i;
  const MAX_TRIES = 25;

  let domain = $state('');
  let status = $state('');
  let isError = $state(false);
  let result: Result | null = $state(null);
  let timer: ReturnType<typeof setTimeout> | undefined;
  let tries = 0;

  function show(msg: string, err = false) {
    status = msg;
    isError = err;
  }

  function gradeColor(g?: string) {
    const c = (g || '?').charAt(0).toUpperCase();
    if (c === 'A') return 'var(--safe)';
    if (c === 'B' || c === 'C') return 'var(--warn)';
    return 'var(--urgent)';
  }

  function fmt(iso: string) {
    try {
      return new Date(iso).toISOString().slice(0, 10);
    } catch {
      return String(iso);
    }
  }

  function poll(d: string) {
    tries++;
    if (tries > MAX_TRIES) {
      show('Still scanning — fresh assessments can take a couple of minutes. Run the check again in a moment.', true);
      return;
    }
    fetch('/api/ssl-check?domain=' + encodeURIComponent(d))
      .then((r) => r.json())
      .then((j) => {
        if (j.status === 'ready') {
          result = j;
          show('Scan complete for ' + j.domain + '.');
        } else if (j.status === 'scanning') {
          timer = setTimeout(() => poll(d), 6000);
        } else {
          show(j.error || 'Check failed.', true);
        }
      })
      .catch(() => show('Network error — try again.', true));
  }

  function submit(e: SubmitEvent) {
    e.preventDefault();
    const d = domain.trim().replace(/^https?:\/\//, '').replace(/\/.*$/, '');
    if (!HOST_RE.test(d)) {
      show('Enter a hostname, e.g. api.yourdomain.com', true);
      return;
    }
    clearTimeout(timer);
    tries = 0;
    result = null;
    show('Checking ' + d + ' …');
    poll(d);
  }
</script>

<form class="ssl-form" autocomplete="off" onsubmit={submit}>
  <input
    class="ssl-input"
    type="text"
    inputmode="url"
    autocapitalize="none"
    autocomplete="off"
    autocorrect="off"
    enterkeyhint="go"
    spellcheck="false"
    placeholder="api.yourdomain.com"
    aria-label="Hostname to check"
    bind:value={domain}
  />
  <button type="submit" class="ssl-btn">Check</button>
</form>
<p class="ssl-status" class:err={isError} role="status" aria-live="polite">{status}</p>

{#if result}
  {@const cert = result.cert || {}}
  <div class="ssl-results">
    <div class="ssl-head">
      <span class="ssl-grade" style:color={result.pq && !result.pqPartial ? 'var(--safe)' : result.pq ? 'var(--warn)' : 'var(--urgent)'}>{result.pq ? (result.pqPartial ? 'PQ PARTIAL' : 'PQ YES') : 'PQ NO'}</span>
      <span class="ssl-cert">
        {#if result.pq}
          Post-quantum key exchange: {result.pqPartial ? 'supported on some endpoints only' : 'supported'} · {result.pqGroups.join(', ')}
        {:else}
          Post-quantum key exchange: not supported · connections use classical key exchange only
        {/if}
        <br />
        {cert.issuedBy || 'Certificate details unavailable'}
        {#if cert.validTo}
          · valid to {fmt(cert.validTo)}{#if cert.daysLeft != null}&nbsp;({cert.daysLeft} day{cert.daysLeft === 1 ? '' : 's'} left){/if}
        {/if}
        {#if cert.keyAlg}· {cert.keyAlg}{cert.keySize ? ' ' + cert.keySize : ''}{/if}
        · cert signature: {cert.sigAlg ? cert.sigAlg + ' (classical)' : 'unknown'}
      </span>
    </div>
    <p class="ssl-note">
      {#if result.pq}
        ML-KEM hybrid key exchange protects captured traffic from harvest-now-decrypt-later collection. The certificate
        signature is still RSA or elliptic-curve; post-quantum certificates are not yet issued by public CAs. See the PKI blueprint in the Systems chapter for how to prepare.
      {:else}
        This hostname still negotiates classical key exchange. Captured connections today can be decrypted retroactively
        once a cryptographically relevant quantum computer exists. See the <a href="/systems/" class="quiet-link" style="margin:0">Systems</a>
        chapter for server-side configuration.
      {/if}
    </p>
    <table class="ssl-table">
      <thead>
        <tr><th>Endpoint</th><th>PQ key exchange</th><th>Grade</th><th>TLS versions</th></tr>
      </thead>
      <tbody>
        {#each result.endpoints as e}
          <tr>
            <td>{e.ip || '?'}</td>
            <td style:color={e.pq.length ? 'var(--safe)' : 'var(--urgent)'}>
              {#if e.pq.length}{e.pq.join(', ')}{:else}classical only{#if e.classical?.length}&nbsp;· {e.classical.slice(0, 3).join(', ')}{/if}{/if}
            </td>
            <td style:color={e.grade ? gradeColor(e.grade) : 'var(--fg-tertiary)'}>{e.grade || 'unrated'}</td>
            <td>{e.tls?.length ? e.tls.join(', ') : e.note || 'n/a'}</td>
          </tr>
        {/each}
      </tbody>
    </table>
  </div>
{/if}
