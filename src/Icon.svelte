<script lang="ts">
  let { name }: {
    name: 'play' | 'help' | 'stats' | 'sound' | 'mute' | 'share' | 'arrow' | 'close' | 'again'
  } = $props()
</script>

<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">
  {#if name === 'play'}
    <path d="M5 4.5q0-3 2.7-1.4L21 11q1.5 1 0 2L7.7 20.9Q5 22.5 5 19.5Z" fill="currentColor" stroke="none"/>
  {:else if name === 'help'}
    <path d="M6.9 8a5.1 5.1 0 1 1 8.3 3.8c-1.9 1.4-3.2 1.3-3.2 3.5" stroke-width="3"/>
    <circle cx="12" cy="20" r="1.7" stroke="none" fill="currentColor"/>
  {:else if name === 'stats'}
    <rect x="2.7" y="10" width="4.5" height="10.5" rx="1.5"/>
    <rect x="9.8" y="3" width="4.5" height="17.5" rx="1.5"/>
    <rect x="16.9" y="7" width="4.5" height="13.5" rx="1.5"/>
  {:else if name === 'sound' || name === 'mute'}
    <path d="M3 9h4l5-5v16l-5-5H3Z"/>
    {#if name === 'mute'}
      <path d="m16.5 9.5 5 5m-5 0 5-5"/>
    {:else}
      <path d="M16 8.4a5 5 0 0 1 0 7.2M19 5.5a9.3 9.3 0 0 1 0 13"/>
    {/if}
  {:else if name === 'share'}
    <path d="M12 15V3m-5 5 5-5 5 5M5 12H3.5v7a2 2 0 0 0 2 2h13a2 2 0 0 0 2-2v-7H19"/>
  {:else if name === 'arrow'}
    <path d="M3 12h17m-7-7 7 7-7 7"/>
  {:else if name === 'again'}
    <path d="M4 11a8 8 0 1 0 3-5M3.5 4v7h7"/>
  {:else}
    <path d="m6 6 12 12M6 18 18 6"/>
  {/if}
</svg>
