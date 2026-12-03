<script lang="ts">
  import { BookOpen } from '@lucide/svelte';
  import { onMount } from 'svelte';
  import CopyButton from './CopyButton.svelte';
  import { dotClass, type Phase } from '../data/types';
  import { checks, initChecks, percent, setChecks } from '../lib/stores';

  let { phases }: { phases: Phase[] } = $props();
  const allItems = $derived(phases.flatMap((p) => p.items));

  onMount(() => initChecks(allItems.map((i) => i.id), true));

  // Before hydration (and during SSR) nothing is ticked.
  const state = $derived($checks ?? {});
  const isDone = (id: string) => state[id] === true;
  const done = $derived(allItems.filter((i) => isDone(i.id)).length);

  const groupPct = (group: string) => percent(allItems.filter((i) => i.group === group).map((i) => isDone(i.id)));

  // number of each phase's first item, counting through the whole list
  const offsets = $derived(phases.map((_, pi) => phases.slice(0, pi).reduce((n, p) => n + p.items.length, 0)));

  const toggle = (id: string, value: boolean) => setChecks({ ...state, [id]: value });
  const markCore = () => setChecks({ ...state, ...Object.fromEntries(allItems.filter((i) => i.core).map((i) => [i.id, true])) });
  const reset = () => setChecks({});
</script>

<div class="score-strip">
  <div>
    <div class="score-item-val">{percent(allItems.map((i) => isDone(i.id)))}%</div>
    <div class="score-item-label">Overall Readiness ({done}/{allItems.length})</div>
  </div>
  <div>
    <div class="score-item-val">{groupPct('hndl')}%</div>
    <div class="score-item-label">Harvest-Now Defense</div>
  </div>
  <div>
    <div class="score-item-val">{groupPct('auth')}%</div>
    <div class="score-item-label">Signatures, Tokens &amp; Certificates</div>
  </div>
  <div style="margin-left:auto; align-self:flex-end">
    <button type="button" class="filter-link" style="margin-right:16px" onclick={markCore}>Mark P0/P1 Done</button>
    <button type="button" class="filter-link" onclick={reset}>Reset</button>
  </div>
</div>

{#each phases as phase, pi}
  <div class="phase-section" id={phase.id}>
    <div class="toolbar">
      <h2 class="toolbar-title"><span class={dotClass(phase.tone)}></span>{phase.title}</h2>
      <span class="toolbar-note">{phase.note}</span>
    </div>
    {#each phase.items as item, ii}
      <label class="check-row" class:done={isDone(item.id)}>
        <input type="checkbox" class="check-input" checked={isDone(item.id)} onchange={(e) => toggle(item.id, e.currentTarget.checked)} />
        <div>
          <div class="check-title">{offsets[pi] + ii + 1}. {item.title}</div>
          <p class="check-desc">{@html item.descHtml}</p>
          {#if item.cmd && item.cmdHtml}
            <div class="check-cmd"><pre>{@html item.cmdHtml}</pre><CopyButton text={item.cmd} label="Copy command" /></div>
          {/if}
          <div class="check-guides">
            <span class="check-guides-label"><BookOpen size={13} aria-hidden="true" />Guides</span>
            {#each item.guides as g}
              <a href={g.href} class="check-guide"><span class="check-guide-kind">{g.kind}</span>{g.label}</a>
            {/each}
          </div>
        </div>
        <div class="p-meta">{item.owner}</div>
      </label>
    {/each}
  </div>
{/each}
