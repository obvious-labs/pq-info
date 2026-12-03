<script lang="ts">
  import { Moon, Sun } from '@lucide/svelte';
  import { onMount } from 'svelte';
  import { applyTheme, currentTheme, savedTheme, systemTheme, type Theme } from '../lib/stores';

  let theme: Theme = $state('light');

  onMount(() => {
    theme = currentTheme();
    // Until the visitor picks one, follow the system setting live.
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const follow = () => {
      if (savedTheme()) return;
      theme = systemTheme();
      document.documentElement.setAttribute('data-theme', theme);
    };
    mq.addEventListener('change', follow);
    return () => mq.removeEventListener('change', follow);
  });

  function choose(t: Theme) {
    theme = t;
    applyTheme(t); // sets the page theme and saves the choice
  }
</script>

<div class="theme-row">
  <span id="theme-label">Theme</span>
  <div class="theme-switch" role="group" aria-labelledby="theme-label">
    <button type="button" aria-pressed={theme === 'light'} onclick={() => choose('light')}><Sun size={13} aria-hidden="true" />Light</button>
    <button type="button" aria-pressed={theme === 'dark'} onclick={() => choose('dark')}><Moon size={13} aria-hidden="true" />Dark</button>
  </div>
</div>
