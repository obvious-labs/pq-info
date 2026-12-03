<script lang="ts">
  import { onMount } from 'svelte';
  import { allItems, phases } from '../data/checklist';
  import { toneClass } from '../data/types';
  import { checks, defaultChecks, initChecks, percent, setChecks } from '../lib/stores';

  onMount(() => initChecks(true));

  // Before hydration (and during SSR) show the first-visit defaults.
  const state = $derived($checks ?? defaultChecks());
  const done = $derived(state.filter(Boolean).length);

  function groupPct(group: string) {
    const idx = allItems.map((it, i) => (it.group === group ? i : -1)).filter((i) => i >= 0);
    return percent(idx.map((i) => state[i]));
  }

  // global index of each item, phase by phase
  const offsets = phases.map((_, pi) => phases.slice(0, pi).reduce((n, p) => n + p.items.length, 0));

  function toggle(i: number, value: boolean) {
    const next = [...state];
    next[i] = value;
    setChecks(next);
  }

  // P0/P1 = all transit items plus the first token/signature items
  const markP0 = () => setChecks(allItems.map((_, i) => i < 6 || i === 9));
  const reset = () => setChecks(allItems.map(() => false));
</script>

<div class="score-strip">
  <div>
    <div class="score-item-val">{percent(state)}%</div>
    <div class="score-item-label">Overall Readiness ({done}/{allItems.length})</div>
  </div>
  <div>
    <div class="score-item-val">{groupPct('hndl')}%</div>
    <div class="score-item-label">Transit HNDL Defense</div>
  </div>
  <div>
    <div class="score-item-val">{groupPct('auth')}%</div>
    <div class="score-item-label">Signature &amp; Token Resilience</div>
  </div>
  <div style="margin-left:auto; align-self:flex-end">
    <button type="button" class="filter-link" style="margin-right:16px" onclick={markP0}>Simulate P0/P1 Done</button>
    <button type="button" class="filter-link" onclick={reset}>Reset</button>
  </div>
</div>

{#each phases as phase, pi}
  <div class="phase-section" id={phase.id}>
    <div class="toolbar">
      <h2 class="toolbar-title {toneClass(phase.tone)}">{phase.title}</h2>
      <span class="toolbar-note">{phase.note}</span>
    </div>
    {#each phase.items as item, ii}
      {@const i = offsets[pi] + ii}
      <label class="check-row" class:done={state[i]}>
        <input type="checkbox" class="check-input" checked={state[i]} onchange={(e) => toggle(i, e.currentTarget.checked)} />
        <div>
          <div class="check-title">{item.title}</div>
          <p class="check-desc">{@html item.desc}</p>
          {#if item.cmd}<div class="check-cmd">{item.cmd}</div>{/if}
        </div>
        <div class="p-meta">{item.owner}</div>
      </label>
    {/each}
  </div>
{/each}
