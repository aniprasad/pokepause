<script lang="ts">
  let { name }: {
    name: 'play' | 'help' | 'stats' | 'sound' | 'mute' | 'share' | 'arrow' | 'close' | 'again' | 'hint' | 'check' | 'clock'
  } = $props()
</script>

<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="butt" stroke-linejoin="miter" aria-hidden="true">
  {#if name === 'play'}
    <path d="M7 4.5 20 12 7 19.5Z" fill="currentColor" stroke="none"/>
  {:else if name === 'sound' || name === 'mute'}
    <path d="M3 9h4l5-4v14l-5-4H3Z" fill="currentColor" stroke="none"/>
    {#if name === 'sound'}
      <path d="M14.7 9a4 4 0 0 1 0 6M17.4 6a8 8 0 0 1 0 12"/>
    {:else}
      <path d="M15.7 8.3 18 10.6l2.3-2.3 1.4 1.4L19.4 12l2.3 2.3-1.4 1.4L18 13.4l-2.3 2.3-1.4-1.4L16.6 12l-2.3-2.3Z" fill="currentColor" stroke="none"/>
    {/if}
  {:else if name === 'help'}
    <circle cx="12" cy="12" r="9"/>
    <path d="M9.5 9.5a2.5 2.5 0 1 1 3.7 2.2c-.8.4-1.2.9-1.2 1.8V14"/>
    <rect x="11" y="16" width="2" height="2" fill="currentColor" stroke="none"/>
  {:else if name === 'stats'}
    <path d="M3 13h4v7H3ZM10 8h4v12h-4ZM17 4h4v16h-4Z" fill="currentColor" stroke="none"/>
  {:else if name === 'share'}
    <path d="M4 13v7h16v-7"/>
    <path d="M12 3 7 8h4v8h2V8h4Z" fill="currentColor" stroke="none"/>
  {:else if name === 'arrow'}
    <path d="M3 11h12V6l6 6-6 6v-5H3Z" fill="currentColor" stroke="none"/>
  {:else if name === 'again'}
    <path d="M19.5 13a7.5 7.5 0 1 1-7.5-7.5"/>
    <path d="M12 2 17.5 5.5 12 9Z" fill="currentColor" stroke="none"/>
  {:else if name === 'hint'}
    <path d="M9.5 17v-2.25a4.5 4.5 0 1 1 5 0V17ZM10 21h4M12 1.5V3.8M2 11h2.5M19.5 11H22M4.9 3.9l1.8 1.8M19.1 3.9l-1.8 1.8"/>
  {:else if name === 'check'}
    <path d="M4 11.5 9.5 17 20 6.5"/>
  {:else if name === 'clock'}
    <circle cx="12" cy="12" r="9"/>
    <path d="M12 6.5V12h4.5"/>
  {:else if name === 'close'}
    <path d="M6.2 4.8 12 10.6l5.8-5.8 1.4 1.4L13.4 12l5.8 5.8-1.4 1.4L12 13.4l-5.8 5.8-1.4-1.4L10.6 12 4.8 6.2Z" fill="currentColor" stroke="none"/>
  {/if}
</svg>
