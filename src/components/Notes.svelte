<script lang="ts">
  import { toneClass, type Tone } from '../data/types';
  import ToneIcon from './ToneIcon.svelte';

  /** A list of short notes: heading on the left, text on the right. */
  let { notes }: { notes: { kicker?: string | null; heading: string; tone: Tone; html: string }[] } = $props();
</script>

<div class="notes">
  {#each notes as n}
    <div class="note">
      <div class="note-head">
        {#if n.kicker}<span class="note-kicker">{n.kicker}</span>{/if}
        <h3 class="note-heading {toneClass(n.tone)}"><ToneIcon tone={n.tone} />{n.heading}</h3>
      </div>
      <div class="note-copy">{@html n.html}</div>
    </div>
  {/each}
</div>
