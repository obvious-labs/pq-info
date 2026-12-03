<script lang="ts">
  // GitHub's official star button (github-buttons, the library behind
  // buttons.github.io), bundled instead of loaded from a third-party script.
  // It renders once per colour scheme, so it is drawn again when the theme changes.
  import { onMount } from 'svelte';

  let { repo }: { repo: string } = $props();
  let host: HTMLSpanElement;

  onMount(() => {
    let alive = true;
    const draw = async () => {
      const { render } = await import('github-buttons');
      const scheme = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
      render(
        {
          href: `https://github.com/${repo}`,
          'data-icon': 'octicon-star',
          'data-show-count': 'true',
          'data-color-scheme': `no-preference: ${scheme}; light: ${scheme}; dark: ${scheme};`,
          'data-text': 'Star',
          'aria-label': `Star ${repo} on GitHub`,
        },
        (el) => {
          if (alive) host.replaceChildren(el);
        },
      );
    };
    draw();
    const observer = new MutationObserver(draw);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    return () => {
      alive = false;
      observer.disconnect();
    };
  });
</script>

<span class="star-button" bind:this={host}>
  <a class="contribute-link" href={`https://github.com/${repo}`}>Star on GitHub</a>
</span>
