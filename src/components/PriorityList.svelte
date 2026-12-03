<script lang="ts">
  import { priorities } from '../data/priorities';
  import { dotClass, toneClass } from '../data/types';

  const roles = ['All', 'Infra', 'Backend', 'Client', 'Security'] as const;
  let role: (typeof roles)[number] = $state('All');
</script>

<div class="toolbar" id="migration-order">
  <h2 class="toolbar-title">Migration Order</h2>
  <div class="text-filters" role="group" aria-label="Filter by role">
    {#each roles as r}
      <button type="button" class="filter-link" class:active={role === r} aria-pressed={role === r} onclick={() => (role = r)}>{r}</button>
    {/each}
  </div>
</div>

<div>
  {#each priorities as p}
    <article class="priority-row" hidden={role !== 'All' && p.role !== role}>
      <div>
        <span class="p-tag {toneClass(p.tone)}"><span class={dotClass(p.tone)}></span>{p.tag}</span>
        <span class="p-window">{p.window}</span>
      </div>
      <div>
        <h3 class="p-title">{p.title}</h3>
        <p class="p-desc">{@html p.desc}</p>
        <div class="p-delta">{@html p.delta}</div>
      </div>
      <div class="p-meta">
        <div>{p.meta}</div>
        <a href="/systems/#{p.link.sys}" class="quiet-link">{p.link.label}</a>
      </div>
    </article>
  {/each}
</div>
