<script lang="ts">
  import burst from './art/impact.svg'
  import host from './art/host.svg'

  let { art, name, playing }: {
    art: string
    name?: string
    playing: boolean
  } = $props()
</script>

<div class="spotlight">
  <div class="rays"></div>
  <div class={['frame', { live: playing, revealed: name }]}>
    <img class="impact" src={burst} alt="" />
    {#if name}
      <svg class="sparks" viewBox="0 0 800 800" aria-hidden="true">
        <defs>
          <path id="gleam" d="M0-43Q5-6 34 0 5 6 0 43-4 5-34 0-5-5 0-43Z" fill="#fffef3"/>
          <path id="star" d="m0-34 11 22 25 3-18 17 5 25L0 21l-23 12 5-25-18-17 25-3Z" fill="#ffec38" stroke="#14153e" stroke-width="5" stroke-linejoin="round"/>
        </defs>
        <use href="#star" transform="translate(223 155) rotate(-17) scale(1.3)"/>
        <use href="#star" transform="translate(633 575) rotate(15)"/>
        <use href="#gleam" transform="translate(128 424)"/>
        <use href="#gleam" transform="translate(678 251) scale(1.06)"/>
        <use href="#gleam" transform="translate(639 205) scale(.54)"/>
        <use href="#gleam" transform="translate(314 633) scale(.8)"/>
      </svg>
    {/if}
    {#if playing || name}
      <img class={['subject', { masked: playing }]} src={art} alt={name ?? 'Mystery animal silhouette'} />
    {:else}
      <img class="mascot" src={host} alt="" />
    {/if}
  </div>
</div>

<style>
  .spotlight {
    grid-area: art;
    position: relative;
    container-type: size;
    pointer-events: none;
    user-select: none;
  }
  .rays, .frame {
    position: absolute;
    top: 50%;
    left: 50%;
    translate: -50% -50%;
    aspect-ratio: 1;
  }
  .rays {
    width: max(168vw, 180vh);
    background: url('./art/speed.svg') center / contain;
    opacity: .61;
  }
  .frame {
    width: var(--art-size);
    container-type: inline-size;
  }
  .impact, .sparks {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
  }
  .mascot, .subject {
    position: absolute;
    inset: 19% 14%;
    width: 72%;
    height: 62%;
    object-fit: contain;
    filter: drop-shadow(.3cqw 1.4cqw 0 #a039234a);
  }
  .mascot {
    width: 66%;
    left: 17%;
    animation: float 3.5s ease-in-out infinite;
  }
  .masked {
    filter: brightness(0) drop-shadow(.3cqw 1.4cqw 0 #ac482655);
  }
  .live .impact { animation: snap .25s ease-out; }
  .revealed .impact { animation: burst .48s cubic-bezier(.18, .72, .24, 1); }
  .revealed .subject { animation: leap .46s cubic-bezier(.15, .8, .45, 1); }
  .sparks { animation: spark .6s cubic-bezier(.23, 1, .34, 1); }
  @keyframes float {
    0%, 100% { transform: translateY(1%) rotate(-1deg); }
    50% { transform: translateY(-2%) rotate(1deg); }
  }
  @keyframes snap {
    from { transform: scale(1.14) rotate(-6deg); }
  }
  @keyframes burst {
    0% { transform: scale(.9); }
    36% { transform: scale(1.15) rotate(4deg); }
  }
  @keyframes leap {
    0% { transform: scale(.96); }
    38% { transform: scale(1.13) rotate(-3deg); }
    72% { transform: scale(.98) rotate(1deg); }
  }
  @keyframes spark {
    0% { transform: scale(.5); opacity: 0; }
    50% { transform: scale(1.1); opacity: 1; }
  }
</style>
