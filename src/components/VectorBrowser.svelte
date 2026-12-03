<script lang="ts">
  import { onMount } from 'svelte';
  import Notes from './Notes.svelte';
  import { dotClass, toneClass, type Vector } from '../data/types';

  let { vectors }: { vectors: Vector[] } = $props();
  let active = $state('');
  const current = $derived(active || vectors[0]?.id);

  // "/compromise/#<id>" opens that scenario
  function fromHash() {
    const h = location.hash.slice(1);
    if (vectors.some((v) => v.id === h)) active = h;
  }
  onMount(() => {
    fromHash();
    window.addEventListener('hashchange', fromHash);
    return () => window.removeEventListener('hashchange', fromHash);
  });

  function select(id: string) {
    active = id;
    history.replaceState(null, '', '#' + id);
  }
</script>

<div class="vector-tabs" role="tablist" style:--tabs={vectors.length}>
  {#each vectors as v}
    <button
      type="button"
      role="tab"
      class="vector-tab"
      class:active={current === v.id}
      aria-selected={current === v.id}
      onclick={() => select(v.id)}
    >
      <span class="p-tag {toneClass(v.tone)}"><span class={dotClass(v.tone)}></span>{v.tag}</span>
      <div class="vector-tab-title">{v.title}</div>
      <div class="vector-tab-sub">{v.sub}</div>
    </button>
  {/each}
</div>

{#each vectors as v}
  <div role="tabpanel" hidden={current !== v.id}>
    <span class="kicker {toneClass(v.tone)}">{v.kicker}</span>
    <h2 class="vector-headline">{v.headline}</h2>
    <p class="vector-intro">{@html v.introHtml}</p>

    {#if v.steps.length}
      <h3 class="view-subhead view-notes-head">How it plays out</h3>
      <Notes notes={v.steps.map((s) => ({ kicker: s.kicker, heading: s.heading, tone: s.tone, html: s.bodyHtml }))} />
    {/if}

    {#if v.notes.length}
      <h3 class="view-subhead view-notes-head">What to do</h3>
      <Notes notes={v.notes.map((n) => ({ kicker: n.kicker, heading: n.heading, tone: n.tone, html: n.bodyHtml }))} />
    {/if}
  </div>
{/each}
