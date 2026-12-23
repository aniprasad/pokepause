<script lang="ts">
  import burst from './art/impact.svg'
  import host from './art/host.svg'
  import whirl from './art/whirl.svg?inline'
  import { generationFor, rosterId, starters, type Puzzle } from './roster'

  let { puzzle, playing, revealed }: {
    puzzle: Puzzle
    playing: boolean
    revealed: boolean
  } = $props()
</script>

<div class={['spotlight', { pixelated: rosterId === 'kanto' }]}>
  <div class="rays"></div>
  <div class="frame">
    <img class="impact" src={burst} alt="" />
    {#if playing || revealed}
      <img class="whirl" src={whirl} alt="" />
    {/if}
    {#if playing}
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
    {/if}
    {#if playing || revealed}
      <img
        class={['subject', { masked: playing, pokemon: puzzle.dex }]}
        src={puzzle.art}
        alt={revealed ? puzzle.name : 'Mystery silhouette'}
      />
      {#if revealed && puzzle.dex}
        <span class="number">#{String(puzzle.dex).padStart(3, '0')} · Gen {generationFor(puzzle.dex)}</span>
      {/if}
    {:else if starters}
      <div class="starters">
        {#each starters as starter (starter.dex)}
          <img src={starter.art} alt="" />
        {/each}
      </div>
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
  :global(.round) .rays {
    opacity: .25;
  }
  :global(.on-air) .rays {
    background: repeating-conic-gradient(from -7deg, #ffec9c77 0deg 8deg, transparent 8deg 24deg);
    opacity: .52;
  }
  .frame {
    width: var(--art-size);
    container-type: inline-size;
  }
  .impact, .whirl {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
  }
  .mascot, .subject {
    position: absolute;
    inset: 15% 8%;
    width: 84%;
    height: 70%;
    object-fit: contain;
    filter: drop-shadow(.3cqw 1.4cqw 0 #a039234a);
  }
  .mascot {
    width: 66%;
    height: 62%;
    inset: 19% 17%;
    animation: float 3.5s ease-in-out infinite;
  }
  .pixelated .subject, .pixelated .starters img { image-rendering: pixelated; }
  .subject.pokemon {
    inset-block: 16% 18%;
    height: 66%;
  }
  .starters {
    position: absolute;
    inset: 0;
    animation: float 3.5s ease-in-out infinite;
  }
  .starters img {
    position: absolute;
    width: 37%;
    height: 37%;
    object-fit: contain;
    filter: drop-shadow(0 1.2cqw #70231d55);
  }
  .starters img:first-child { left: 10%; bottom: 16%; }
  .starters img:nth-child(2) { left: 31.5%; top: 10%; }
  .starters img:last-child { right: 10%; bottom: 16%; }
  .number {
    position: absolute;
    left: 50%;
    top: 84%;
    translate: -50% 0;
    background: var(--ink);
    color: var(--cream);
    border-radius: .4em;
    padding: .28em .75em;
    font: 900 clamp(.7rem, 3.1cqw, 1.25rem)/1 'Nunito Variable', sans-serif;
    letter-spacing: .09em;
    text-transform: uppercase;
    white-space: nowrap;
  }
  :global(.on-air) .number { visibility: hidden; }
  .masked {
    filter: brightness(0) url(#ink) drop-shadow(-.35cqw .85cqw #fff) drop-shadow(-.25cqw .8cqw #d5633c75);
  }
  .impact, .whirl { transition: opacity .28s ease; }
  .whirl { opacity: 0; }
  :global(.on-air) .impact { opacity: 0; transition: none; }
  :global(.on-air) .whirl { opacity: 1; transition: none; animation: snap var(--accent) ease-out; }
  .mystery {
    position: absolute;
    top: 6.5%;
    right: 5%;
    width: 12%;
    rotate: 13deg;
    overflow: visible;
    animation: stamp var(--accent) cubic-bezier(.17, .9, .32, 1.4) calc(var(--accent) * .6) backwards;
  }
  :global(.revealing) .whirl { animation: burst calc(var(--accent) * 2) ease-out; }
  :global(.revealing) .subject { animation: leap calc(var(--accent) * 2) ease-in-out; }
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
    50% { transform: scale(1.06) rotate(4deg); }
  }
  @keyframes leap {
    50% { transform: scale(1.05) rotate(-2deg); }
    82% { transform: scale(.98) rotate(1deg); }
  }
</style>
