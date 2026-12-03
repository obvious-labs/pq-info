<script lang="ts">
  import { onMount } from 'svelte';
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
      <div class="steps-three">
        {#each v.steps as s}
          <div>
            {#if s.kicker}<span class="kicker {toneClass(s.tone)}">{s.kicker}</span>{/if}
            <h4 class="note-heading">{s.heading}</h4>
            <p class="note-copy">{@html s.bodyHtml}</p>
          </div>
        {/each}
      </div>
    {/if}

    {#if v.notes.length}
      <div class="notes-cols">
        {#each v.notes as n}
          <div>
            <h4 class="note-heading {toneClass(n.tone)}">{n.heading}</h4>
            <p class="note-copy">{@html n.bodyHtml}</p>
          </div>
        {/each}
      </div>
    {/if}
  </div>
{/each}
