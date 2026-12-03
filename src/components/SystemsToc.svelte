<script lang="ts">
  import { toneClass, type Tone } from '../data/types';
  import { activeSystem } from '../lib/stores';

  let { systems }: { systems: { id: string; label: string; pri: string; tone: Tone }[] } = $props();

  function select(e: MouseEvent, id: string) {
    e.preventDefault();
    activeSystem.set(id);
    history.replaceState(null, '', '#' + id);
    document.getElementById('blueprints')?.scrollIntoView({ block: 'start' });
    document.dispatchEvent(new CustomEvent('pq:close-sidebar'));
  }
</script>

<ol class="toc-sub">
  {#each systems as s}
    <li>
      <a
        href="/systems/#{s.id}"
        class="toc-sys"
        class:is-current={$activeSystem === s.id}
        aria-current={$activeSystem === s.id ? 'true' : undefined}
        onclick={(e) => select(e, s.id)}
      >
        <span>{s.label}</span><span class="toc-pri {toneClass(s.tone)}">{s.pri}</span>
      </a>
    </li>
  {/each}
</ol>
