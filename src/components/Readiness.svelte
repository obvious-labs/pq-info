<script lang="ts">
  import { onMount } from 'svelte';
  import { initChecks, readiness } from '../lib/stores';

  // ids: every checklist item. initial: server-rendered value, shown until the browser state loads.
  let { ids, initial = null }: { ids: string[]; initial?: number | null } = $props();
  let mounted = $state(false);

  onMount(() => {
    initChecks(ids, false);
    mounted = true;
  });

  const pct = $derived(mounted ? $readiness : initial);
</script>

<a href="/checklist/" class="readiness" title="Your checklist progress on this device">
  <span class="readiness-row">
    <span>Readiness</span>
    <strong>{pct === null ? '—' : pct + '%'}</strong>
  </span>
  <span class="readiness-track"><span class="readiness-fill" style:width="{pct ?? 0}%"></span></span>
</a>
