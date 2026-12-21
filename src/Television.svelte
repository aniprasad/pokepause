<script lang="ts">
  import cabinet from './art/television.svg'
  import mystery from './art/mystery.svg'
  import { ROUND_MS } from './game'

  let { art, name, playing, practice, remaining }: {
    art: string
    name?: string
    playing: boolean
    practice: boolean
    remaining: number
  } = $props()

  const seconds = $derived(Math.ceil(remaining / 1000))
</script>

<div class="television">
  <svg class="doodles" viewBox="0 0 680 460" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <g stroke-width="5">
      <path d="m-30 154-28-7m40-12-17-22m3 62-16 7"/>
      <path d="m715 320 18-14m-12 34 31-3m-40 20 22 16"/>
    </g>
    <g stroke-width="4">
      <path fill="#ffcb46" d="M735 108q3 25 23 29-20 5-23 29-4-24-24-29 20-4 24-29Z"/>
      <path fill="#ff8069" d="M-65 294q4 31 28 35-24 4-28 34-4-30-28-34 24-4 28-35Z"/>
      <circle cx="692" cy="192" r="6" fill="#ff8069"/>
      <circle cx="-112" cy="273" r="7" fill="#89ded7"/>
    </g>
  </svg>
  <img class="cabinet" src={cabinet} alt="" draggable="false" />
  <div class={['screen', { revealed: name !== undefined }]}>
    <svg class="glints" viewBox="0 0 492 283" fill="#fff9ec" aria-hidden="true">
      <path d="M78 77q2 17 15 19-13 3-15 20-2-17-15-20 13-2 15-19Zm337 89q3 22 20 25-17 3-20 25-3-22-20-25 17-3 20-25Z"/>
      <path fill="#ffed92" d="M86 198q2 13 12 15-10 2-12 15-2-13-12-15 10-2 12-15Zm352-118q1 12 10 14-9 1-10 14-2-13-11-14 9-2 11-14Z"/>
      <circle cx="44" cy="161" r="4"/>
      <circle cx="451" cy="146" r="3"/>
      <circle cx="383" cy="228" r="4"/>
      <circle cx="126" cy="57" r="3"/>
    </svg>

    {#if playing || name}
      <img class={['subject', { masked: playing }]} src={art} alt={name ?? 'Mystery animal silhouette'} draggable="false" />
    {:else}
      <img class="mascot" src={mystery} alt="" draggable="false" />
    {/if}

    <span class="channel">{practice ? 'Practice' : 'Daily'}</span>
    {#if !name}
      <span class={['clock', { urgent: seconds <= 3 }]} role="timer" aria-label="{seconds} seconds left">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true">
          <circle cx="12" cy="12" r="9.5"/>
          <path d="M12 6.7V12l3.5 2"/>
        </svg>
        {seconds}s
      </span>
    {/if}
    {#if playing}
      <div class="track" aria-hidden="true">
        <div class={{ urgent: seconds <= 3 }} style:transform="scaleX({remaining / ROUND_MS})"></div>
      </div>
    {/if}
  </div>
</div>

<style>
  .television {
    width: var(--tv-width);
    position: relative;
    flex: none;
    container-type: inline-size;
    user-select: none;
    pointer-events: none;
  }
  .cabinet {
    width: 100%;
    aspect-ratio: 680 / 460;
    display: block;
  }
  .doodles, .glints {
    position: absolute;
    inset: 0;
    width: 100%;
    overflow: visible;
  }
  .screen {
    position: absolute;
    inset: 21.52% 21.47% 16.96% 6.18%;
    border-radius: 7% / 12%;
    overflow: hidden;
    background:
      repeating-conic-gradient(from -9deg at 50% 54%, #ffffff26 0deg 12deg, transparent 12deg 24deg),
      radial-gradient(ellipse at 50% 54%, #befff0 0%, #63e0d6 58%, #33b8be 100%);
  }
  .screen::after {
    content: '';
    position: absolute;
    inset: 0;
    border-radius: inherit;
    background: repeating-linear-gradient(transparent 0 3px, #1660740b 3px 4px);
    box-shadow: inset 0 .9cqw 1.5cqw #123b5245;
  }
  .mascot, .subject {
    position: absolute;
    top: 8%;
    left: 13%;
    width: 74%;
    height: 85%;
    object-fit: contain;
  }
  .mascot {
    animation: hover 3.2s ease-in-out infinite;
  }
  .masked {
    filter: brightness(0);
    opacity: .91;
    top: 12%;
    height: 75%;
  }
  .revealed .subject {
    animation: pop .42s cubic-bezier(.22, .9, .38, 1.3);
  }
  .revealed .glints {
    animation: sparkle .5s ease-out;
  }
  .channel, .clock {
    position: absolute;
    top: 6.5%;
    display: flex;
    align-items: center;
    line-height: 1;
    height: max(4.8cqw, 18px);
    border-radius: 99px;
    font-weight: 1000;
  }
  .channel {
    left: 4%;
    font-size: max(1.95cqw, 9px);
    letter-spacing: .095em;
    padding: .12em .85em 0 .72em;
    gap: .5em;
    background: var(--ink);
    color: var(--paper);
    text-transform: uppercase;
  }
  .channel::before {
    content: '';
    border-radius: 100%;
    width: .73em;
    height: .73em;
    background: #ff7965;
  }
  .clock {
    right: 4%;
    gap: .27em;
    padding-inline: .55em;
    font-size: max(2.86cqw, 12px);
    background: #fff9eced;
    font-variant-numeric: tabular-nums;
  }
  .clock svg { width: 1em; }
  .track {
    position: absolute;
    inset: auto 9% 6%;
    border-radius: 1em;
    background: var(--ink);
    padding: max(.4cqw, 2px);
  }
  .track div {
    height: max(1.2cqw, 4px);
    border-radius: 1em;
    transform-origin: left;
    background: #ffda51;
  }
  .clock.urgent, .track .urgent { background: #ff7965; }
  @keyframes hover {
    0%, 100% { transform: translateY(1.4%); }
    50% { transform: translateY(-1.4%); }
  }
  @keyframes pop {
    0% { transform: scale(.92); }
    58% { transform: scale(1.07); }
    100% { transform: scale(1); }
  }
  @keyframes sparkle {
    0% { transform: scale(.7); opacity: 0; }
    55% { transform: scale(1.1); }
  }
  @media (max-width: 890px), (max-height: 460px) {
    .doodles { display: none; }
  }
  @container (width < 420px) {
    .channel, .clock { top: 5%; }
    .mascot, .subject { top: 14%; height: 80%; }
    .masked { top: 19%; height: 68%; }
  }
  @container (width < 270px) {
    .channel { display: none; }
    .clock { font-size: 10px; height: 15px; }
  }
</style>
