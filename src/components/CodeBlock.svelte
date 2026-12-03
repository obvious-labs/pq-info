<script lang="ts">
  import type { CodeTab } from '../data/types';
  import CopyButton from './CopyButton.svelte';

  /**
   * A code sample on a tinted surface with a copy button. Pass `code` (and
   * optionally highlighted `html`) for one block, or `tabs` for one tab per
   * system; the copy button copies the tab that is showing.
   */
  let {
    label,
    code = '',
    html = undefined,
    tabs = undefined,
    copyLabel = 'Copy',
  }: { label: string; code?: string; html?: string; tabs?: CodeTab[]; copyLabel?: string } = $props();

  const items = $derived<CodeTab[]>(tabs ?? [{ name: null, code, html: html ?? '' }]);
  const tabbed = $derived(items.length > 1);
  let active = $state(0);
  const current = $derived(items[Math.min(active, items.length - 1)]);

  const uid = $props.id();
  let tabEls: HTMLButtonElement[] = $state([]);

  function onKey(e: KeyboardEvent) {
    const n = items.length;
    const to = e.key === 'ArrowRight' ? (active + 1) % n : e.key === 'ArrowLeft' ? (active - 1 + n) % n : e.key === 'Home' ? 0 : e.key === 'End' ? n - 1 : -1;
    if (to < 0) return;
    e.preventDefault();
    active = to;
    tabEls[to]?.focus();
  }
</script>

<div class="code-surface" class:code-tabbed={tabbed}>
  <div class="code-bar">
    {#if tabbed}
      <div class="code-tabs" role="tablist" aria-label={label}>
        {#each items as t, i}
          <button
            bind:this={tabEls[i]}
            type="button"
            role="tab"
            id="code-{uid}-tab-{i}"
            class="code-tab"
            aria-selected={i === active}
            aria-controls="code-{uid}-panel-{i}"
            tabindex={i === active ? 0 : -1}
            onclick={() => (active = i)}
            onkeydown={onKey}>{t.name}</button
          >
        {/each}
      </div>
    {:else}
      <span class="code-label">{label}</span>
    {/if}
    <CopyButton text={current.code} label={tabbed ? `${copyLabel} ${current.name}` : copyLabel} />
  </div>
  {#each items as t, i}
    <pre
      class="code-pre"
      id="code-{uid}-panel-{i}"
      role={tabbed ? 'tabpanel' : undefined}
      aria-labelledby={tabbed ? `code-${uid}-tab-${i}` : undefined}
      hidden={i !== active}>{#if t.html}{@html t.html}{:else}{t.code}{/if}</pre>
  {/each}
</div>
