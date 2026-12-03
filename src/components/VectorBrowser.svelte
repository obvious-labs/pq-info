<script lang="ts">
  import { vectors } from '../data/vectors';
  import { dotClass, toneClass } from '../data/types';

  let active = $state(vectors[0].id);
</script>

<div class="vector-tabs" role="tablist">
  {#each vectors as v}
    <button
      type="button"
      role="tab"
      class="vector-tab"
      class:active={active === v.id}
      aria-selected={active === v.id}
      onclick={() => (active = v.id)}
    >
      <span class="p-tag {toneClass(v.tone)}"><span class={dotClass(v.tone)}></span>{v.tag}</span>
      <div class="vector-tab-title">{v.title}</div>
      <div class="vector-tab-sub">{v.sub}</div>
    </button>
  {/each}
</div>

{#each vectors as v}
  <div role="tabpanel" hidden={active !== v.id}>
    {@html v.body}
  </div>
{/each}
