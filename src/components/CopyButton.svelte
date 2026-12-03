<script lang="ts">
  import { Check, Copy } from '@lucide/svelte';

  let { text, label = 'Copy' }: { text: string; /** accessible name and tooltip */ label?: string } = $props();

  let copied = $state(false);
  let timer: ReturnType<typeof setTimeout> | undefined;

  function copy(e: MouseEvent) {
    // inside a checklist row the button sits in a <label>; do not tick the box
    e.preventDefault();
    navigator.clipboard?.writeText(text).catch(() => {});
    copied = true;
    clearTimeout(timer);
    timer = setTimeout(() => (copied = false), 1400);
  }
</script>

<button type="button" class="copy-action" class:copied aria-label={copied ? 'Copied' : label} title={copied ? 'Copied' : label} onclick={copy}>
  {#if copied}<Check size={15} aria-hidden="true" />{:else}<Copy size={15} aria-hidden="true" />{/if}
</button>
