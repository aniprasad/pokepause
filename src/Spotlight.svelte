<script lang="ts">
  import burst from './art/impact.svg'
  import host from './art/host.svg'
  import whirl from './art/whirl.svg?inline'

  let { art, name, playing }: {
    art: string
    name?: string
    playing: boolean
  } = $props()
</script>

<div class="spotlight">
  <div class={['rays', { warm: playing }]}></div>
  <div class={['frame', { live: playing, revealed: name }]}>
    <img class="impact" src={burst} alt="" />
    {#if playing}
      <img class="whirl" src={whirl} alt="" />
      <svg class="mystery" viewBox="0 0 170 208" stroke="#101437" stroke-linejoin="round" aria-hidden="true">
        <defs>
          <filter id="ink" color-interpolation-filters="sRGB">
            <feFlood flood-color="#182367"/>
            <feComposite in2="SourceAlpha" operator="in"/>
          </filter>
          <path id="hook" d="M15 60Q17 9 85 9c46 0 72 19 72 54 0 48-56 43-56 71l-48 1c-3-53 50-48 50-72 0-18-31-19-34 1Zm36 112c0-30 54-35 54-1 0 30-54 33-54 1Z"/>
        </defs>
        <use href="#hook" x="-4" y="5" fill="#101437" stroke="#fffde9" stroke-width="17"/>
        <use href="#hook" x="-4" y="6" fill="#101437" stroke-width="10"/>
        <use href="#hook" fill="#ffdf2d" stroke-width="10"/>
        <path d="M34 45q11-26 52-23M66 170q2-6 10-7" stroke="#fffbe1" stroke-width="8" stroke-linecap="round" fill="none"/>
      </svg>
    {:else if name}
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
  .warm {
    background: #ffdf6a;
    mask: url('./art/speed.svg') center / contain;
    opacity: .85;
  }
  .frame {
    width: var(--art-size);
    container-type: inline-size;
  }
  .impact, .sparks, .whirl {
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
    filter: brightness(0) url(#ink) drop-shadow(-.35cqw .85cqw #fff) drop-shadow(-.25cqw .8cqw #d5633c75);
  }
  .live .impact { visibility: hidden; }
  .whirl { animation: snap var(--accent) ease-out; }
  .mystery {
    position: absolute;
    top: 5%;
    right: 9%;
    width: 17%;
    rotate: 13deg;
    overflow: visible;
    animation: stamp var(--accent) cubic-bezier(.17, .9, .32, 1.4) calc(var(--accent) * .6) backwards;
  }
  .revealed .impact { animation: burst calc(var(--accent) * 2) ease-out; }
  .revealed .subject { animation: leap calc(var(--accent) * 2) ease-in-out; }
  .sparks { animation: spark calc(var(--accent) * 2) ease-out; }
  @keyframes float {
    0%, 100% { transform: translateY(1%) rotate(-1deg); }
    50% { transform: translateY(-2%) rotate(1deg); }
  }
  @keyframes snap {
    from { transform: scale(1.1) rotate(-24deg); }
  }
  @keyframes stamp {
    from { transform: translate(-20%, 26%) scale(.45) rotate(-18deg); opacity: 0; }
    35% { opacity: 1; }
  }
  @keyframes burst {
    0% { transform: scale(.9); }
    50% { transform: scale(1.13) rotate(4deg); }
  }
  @keyframes leap {
    50% { transform: scale(1.12) rotate(-3deg); }
    82% { transform: scale(.98) rotate(1deg); }
  }
  @keyframes spark {
    0% { transform: scale(.5); opacity: 0; }
    50% { transform: scale(1.1); opacity: 1; }
  }
</style>
