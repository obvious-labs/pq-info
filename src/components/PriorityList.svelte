<script lang="ts">
  import { ArrowRight } from '@lucide/svelte';
  import { toneClass, type Priority } from '../data/types';

  let { priorities }: { priorities: Priority[] } = $props();

  const roles = ['All', 'Infra', 'Backend', 'Client', 'Security'] as const;
  let role: (typeof roles)[number] = $state('All');
</script>

<div class="toolbar" id="migration-order">
  <h2 class="toolbar-title">What to migrate first</h2>
  <div class="text-filters" role="group" aria-label="Filter by role">
    {#each roles as r}
      <button type="button" class="filter-link" class:active={role === r} aria-pressed={role === r} onclick={() => (role = r)}>{r}</button>
    {/each}
  </div>
</div>

<div>
  {#each priorities as p}
    <article class="priority-row" hidden={role !== 'All' && p.role !== role}>
      <span class="p-badge {toneClass(p.tone)}">{p.pri}</span>
      <div>
        <h3 class="p-title">{p.title}</h3>
        <p class="p-desc">{@html p.descHtml}</p>
        <div class="p-delta">{@html p.deltaHtml}</div>
      </div>
      <div class="p-meta">
        <div>{p.meta}</div>
        <a href={p.link.href} class="quiet-link">{p.link.label.replace(/\s*→$/, '')}<ArrowRight size={13} aria-hidden="true" /></a>
      </div>
    </article>
  {/each}
</div>
