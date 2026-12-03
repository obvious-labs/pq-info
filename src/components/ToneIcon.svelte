<script lang="ts">
  import { CircleAlert, ShieldCheck, TriangleAlert } from '@lucide/svelte';
  import type { Tone } from '../data/types';

  let { tone, size = 16 }: { tone: Tone; size?: number } = $props();
</script>

{#if tone === 'urgent'}<TriangleAlert {size} aria-hidden="true" />{:else if tone === 'warn'}<CircleAlert {size} aria-hidden="true" />{:else if tone === 'safe'}<ShieldCheck {size} aria-hidden="true" />{/if}
