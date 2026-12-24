<script lang="ts">
  import host from './art/host.svg'
  import { generationFor, rosterId, starters, type Puzzle } from './roster'

  let { puzzle, playing, revealed }: {
    puzzle: Puzzle
    playing: boolean
    revealed: boolean
  } = $props()
</script>

<div class={['spotlight', { pixelated: rosterId === 'kanto' }]}>
  {#if playing || revealed}
    <svg width="0" height="0" aria-hidden="true">
      <filter id="ink" color-interpolation-filters="sRGB">
        <feFlood flood-color="#162e49"/>
        <feComposite in2="SourceAlpha" operator="in"/>
      </filter>
    </svg>
    <div class="shadow"></div>
    <img
      class={['subject', { masked: playing }]}
      src={puzzle.art}
      alt={revealed ? puzzle.name : 'Mystery silhouette'}
      draggable="false"
    />
    {#if revealed && puzzle.dex}
      <span class="number">#{String(puzzle.dex).padStart(3, '0')} · Gen {generationFor(puzzle.dex)}</span>
    {/if}
  {:else if starters}
    <div class="starters">
      {#each starters as starter (starter.dex)}
        <div class="starter"><img src={starter.art} alt="" /></div>
      {/each}
    </div>
  {:else}
    <div class="shadow"></div>
    <img class="mascot" src={host} alt="" />
  {/if}
</div>

<style>
  .spotlight {
    position: relative;
    grid-area: art;
    width: 100%;
    height: 100%;
    display: grid;
    place-items: center;
    container-type: size;
    pointer-events: none;
    user-select: none;
  }
  .spotlight > * { grid-area: 1 / 1; }
  .starters {
    position: relative;
    align-self: end;
    width: min(93cqw, 235cqh);
    height: 100%;
    container-type: inline-size;
  }
  .starter {
    position: absolute;
    bottom: 0;
    left: 0;
    width: 34%;
  }
  .starter:nth-child(2) { left: 34%; width: 33%; bottom: 2.5cqw; }
  .starter:last-child { left: auto; right: 1%; width: 31%; bottom: .6cqw; }
  .starter img {
    display: block;
    position: relative;
    width: 100%;
    transform-origin: 50% 100%;
    animation: settle .48s ease-out backwards;
  }
  .starter:nth-child(2) img { animation-delay: .06s; }
  .starter:last-child img { animation-delay: .12s; }
  .starter::before, .shadow {
    content: '';
    position: absolute;
    background: #23544570;
    border-radius: 57% 46% 66% 42% / 47% 58% 51% 54%;
    rotate: -2deg;
  }
  .starter::before { bottom: -3%; left: 3%; width: 102%; height: 15%; }
  .starter:nth-child(2)::before { width: 79%; left: 7%; }
  .shadow { width: min(53cqw, 70cqh); height: 8%; bottom: -4%; }
  .mascot, .subject {
    position: relative;
    width: min(93cqw, 155cqh);
    height: 100cqh;
    object-fit: contain;
  }
  .mascot { animation: settle .48s ease-out; }
  .pixelated .subject, .pixelated .starters img { image-rendering: pixelated; }
  .subject {
    --silhouette: brightness(0) url(#ink) drop-shadow(0 2px 0 #fffbd6);
    transform-origin: 50% 80%;
  }
  .masked {
    filter: var(--silhouette);
    animation: settle var(--accent) ease-out;
  }
  :global(.revealing) .subject {
    animation: reveal var(--accent) step-end, settle calc(var(--accent) * 1.6) var(--accent) ease-out;
  }
  .number {
    position: absolute;
    top: calc(100% + .65em);
    color: var(--cream);
    background: var(--ink);
    padding: .21em .8em;
    border-radius: .25em;
    font-size: clamp(.78rem, 3.8cqh, 1.08rem);
    font-weight: 850;
    letter-spacing: .08em;
    text-transform: uppercase;
  }
  :global(.revealing) .number, :global(.compact) .number { visibility: hidden; }
  @keyframes settle {
    0% { transform: translateY(.6em) scale(.93); }
    48% { transform: translateY(-.2em) scale(1.02); }
  }
  @keyframes reveal { from { filter: var(--silhouette); } to { filter: none; } }
  @media (max-aspect-ratio: 3/4) {
    .starters { width: min(94cqw, 172cqh); }
    .starter { width: 39%; z-index: 1; }
    .starter:nth-child(2) {
      width: 40%;
      left: 30.5%;
      bottom: min(17.5cqw, 100% - 46cqw);
      z-index: 0;
    }
    .starter:last-child { width: 36%; right: 0; }
  }
  :global(.compact) .shadow { display: none; }
  @media (min-width: 540px) {
    :global(.compact) .spotlight { height: 84%; }
  }
</style>
