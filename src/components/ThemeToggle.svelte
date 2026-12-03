<script lang="ts">
  import { onMount } from 'svelte';
  import { applyTheme, currentTheme, type Theme } from '../lib/stores';

  let theme: Theme = $state('light');

  onMount(() => {
    theme = currentTheme();
  });

  function toggle() {
    theme = theme === 'dark' ? 'light' : 'dark';
    applyTheme(theme);
  }
</script>

<button type="button" class="theme-toggle" onclick={toggle}>
  Theme: {theme === 'dark' ? 'Dark' : 'Light'}
</button>
