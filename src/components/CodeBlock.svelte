<script lang="ts">
  import CopyButton from './CopyButton.svelte';

  let {
    label,
    code,
    html = undefined,
    copyLabel = 'Copy',
  }: { label: string; code: string; /** highlighted markup for `code` */ html?: string; copyLabel?: string } = $props();
</script>

<div class="code-surface">
  <div class="code-bar">
    <span>{label}</span>
    <CopyButton text={code} label={copyLabel} />
  </div>
  <pre class="code-pre">{#if html}{@html html}{:else}{code}{/if}</pre>
</div>
