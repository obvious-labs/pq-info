<script lang="ts">
  import { onMount } from 'svelte';
  import { systems } from '../data/systems';
  import { toneClass } from '../data/types';
  import { activeSystem } from '../lib/stores';
  import CodeBlock from './CodeBlock.svelte';

  const ids = new Set(systems.map((s) => s.id));

  function fromHash() {
    const h = location.hash.slice(1);
    if (ids.has(h)) activeSystem.set(h);
  }

  onMount(() => {
    fromHash();
    window.addEventListener('hashchange', fromHash);
    return () => window.removeEventListener('hashchange', fromHash);
  });

  function select(id: string) {
    activeSystem.set(id);
    history.replaceState(null, '', '#' + id);
  }
</script>

<div class="split-layout" id="blueprints">
  <!-- in-page index; hidden on wide screens where the sidebar lists the blueprints -->
  <div class="side-index" role="tablist" aria-label="System layers">
    {#each systems as s}
      <button
        type="button"
        role="tab"
        class="index-btn"
        class:active={$activeSystem === s.id}
        aria-selected={$activeSystem === s.id}
        onclick={() => select(s.id)}
      >
        <span>{s.num} {s.label}</span><span class={toneClass(s.tone)}>{s.pri}</span>
      </button>
    {/each}
  </div>

  <div>
    {#each systems as s}
      <div role="tabpanel" hidden={$activeSystem !== s.id}>
        <span class="kicker {toneClass(s.kickerTone)}">{s.kicker}</span>
        <h2 class="view-title">{s.title}</h2>
        <p class="view-lead">{@html s.lead}</p>
        <CodeBlock label={s.code.label} code={s.code.text} />
        {#if s.notes.length}
          <div class="notes-cols">
            {#each s.notes as n}
              <div>
                <h4 class="note-heading {toneClass(n.tone)}">{n.heading}</h4>
                <p class="note-copy">{@html n.body}</p>
              </div>
            {/each}
          </div>
        {/if}
      </div>
    {/each}
  </div>
</div>
