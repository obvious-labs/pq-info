<script lang="ts">
  let {
    label,
    code,
    copyLabel = 'Copy',
    style = undefined,
  }: { label: string; code: string; copyLabel?: string; style?: string } = $props();

  let copied = $state(false);
  let timer: ReturnType<typeof setTimeout> | undefined;

  function copy() {
    navigator.clipboard?.writeText(code).catch(() => {});
    copied = true;
    clearTimeout(timer);
    timer = setTimeout(() => (copied = false), 1400);
  }
</script>

<div class="code-surface" {style}>
  <div class="code-bar">
    <span>{label}</span>
    <button type="button" class="copy-action" onclick={copy}>{copied ? 'Copied' : copyLabel}</button>
  </div>
  <pre class="code-pre">{code}</pre>
</div>
