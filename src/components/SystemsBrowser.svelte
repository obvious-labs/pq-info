<script lang="ts">
  import { ArrowRight } from '@lucide/svelte';
  import { onMount, tick } from 'svelte';
  import { toneClass, type SystemBlueprint } from '../data/types';
  import { activeSystem } from '../lib/stores';
  import CodeBlock from './CodeBlock.svelte';
  import Notes from './Notes.svelte';

  let { systems }: { systems: SystemBlueprint[] } = $props();
  const ids = $derived(new Set(systems.map((s) => s.id)));

  function fromHash() {
    const h = location.hash.slice(1);
    if (ids.has(h)) activeSystem.set(h);
  }

  onMount(() => {
    fromHash();
    window.addEventListener('hashchange', fromHash);
    return () => window.removeEventListener('hashchange', fromHash);
  });

  let index: HTMLDivElement;
  let layout: HTMLDivElement;

  async function select(id: string, toTop = false) {
    activeSystem.set(id);
    history.replaceState(null, '', '#' + id);
    await tick();
    // phone layout: keep the chosen chip visible in the scrolling strip,
    // and start the new system at its top
    index?.querySelector<HTMLElement>('.index-btn.active')?.scrollIntoView({ block: 'nearest', inline: 'center' });
    if (toTop || layout.getBoundingClientRect().top < 0) layout.scrollIntoView();
  }
</script>

<div class="split-layout" id="blueprints" bind:this={layout}>
  <!-- in-page index; hidden on wide screens where the sidebar lists the blueprints -->
  <div class="side-index" role="tablist" aria-label="System layers" bind:this={index}>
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
    {#each systems as s, i}
      <div role="tabpanel" hidden={$activeSystem !== s.id}>
        <span class="kicker {toneClass(s.tone)}">{s.kicker}</span>
        <h2 class="view-title">{@html s.titleHtml}</h2>
        <p class="view-lead">{@html s.leadHtml}</p>
        {#if s.introHtml}<div class="view-body">{@html s.introHtml}</div>{/if}
        <CodeBlock label={s.code.label} tabs={s.code.tabs} />
        {#if s.explainHtml}
          <div class="view-body view-explain">
            <h3 class="view-subhead">What this example does</h3>
            {@html s.explainHtml}
          </div>
        {/if}
        {#if s.notes.length}
          <h3 class="view-subhead view-notes-head">What to watch for</h3>
          <Notes notes={s.notes.map((n) => ({ heading: n.heading, tone: n.tone, html: n.bodyHtml }))} />
        {/if}
        {#if systems[i + 1]}
          {@const next = systems[i + 1]}
          <a class="system-next" href={'#' + next.id} onclick={(e) => { e.preventDefault(); select(next.id, true); }}>
            <span class="foot-dir">Next system<ArrowRight size={13} aria-hidden="true" /></span>
            <span class="foot-title">{next.num} {next.label}</span>
          </a>
        {/if}
      </div>
    {/each}
  </div>
</div>
