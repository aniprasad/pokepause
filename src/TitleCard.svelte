<script lang="ts">
  let { name, practice }: { name?: string; practice: boolean } = $props()
  const lead = $derived(name ? `It's ${/^[aeiou]/i.test(name) ? 'an' : 'a'}` : "Who's that")
  const punch = $derived(name ? `${name}!` : 'Animal?')
</script>

<div class="title-card">
  <span class="ribbon">{practice ? 'Practice' : 'Daily challenge'}</span>
  <h1>
    <span class="transcript">{lead} <span>{punch.toLowerCase()}</span></span>
    <svg viewBox="0 0 620 308" text-anchor="middle" stroke-linejoin="round" stroke="var(--ink)" aria-hidden="true">
      <defs>
        <linearGradient id="cream" x2="0" y2="1">
          <stop stop-color="#fff"/>
          <stop offset=".56" stop-color="#fffdfa"/>
          <stop offset="1" stop-color="#bdeaff"/>
        </linearGradient>
        <linearGradient id="gold" x2="0" y2="1">
          <stop stop-color="#fff78d"/>
          <stop offset=".32" stop-color="#ffe83a"/>
          <stop offset=".68" stop-color="#ffd42a"/>
          <stop offset="1" stop-color="#ffab1d"/>
        </linearGradient>
        <text id="lead" x="307" y="115" font-size="122" textLength={name ? 288 : 482} lengthAdjust="spacingAndGlyphs">{lead.toUpperCase()}</text>
        <text id="punch" x="304" y="265" font-size="186" textLength={name && name.length < 6 ? 500 : 558} lengthAdjust="spacingAndGlyphs">{punch.toUpperCase()}</text>
      </defs>
      <g class="lead">
        <use href="#lead" x="-5" y="10" fill="var(--ink)" stroke-width="26" />
        <use href="#lead" fill="url(#cream)" stroke-width="20" paint-order="stroke" />
      </g>
      <g class="punch">
        <use href="#punch" x="-5" y="14" fill="var(--ink)" stroke-width="26" />
        <use href="#punch" fill="url(#gold)" stroke-width="24" paint-order="stroke" />
      </g>
    </svg>
  </h1>
</div>

<style>
  .title-card {
    display: grid;
    justify-items: center;
    transform: rotate(-5deg);
    margin-bottom: 3cqw;
  }
  .ribbon {
    position: relative;
    background: var(--ink);
    color: #fffce9;
    font: 1000 clamp(.72rem, 3.1cqw, 1.3rem)/1 'Nunito Variable', sans-serif;
    padding: .44em 1em .41em;
    margin-bottom: 1cqw;
    letter-spacing: .12em;
    text-transform: uppercase;
    transform: skew(-12deg);
  }
  .ribbon::before, .ribbon::after {
    content: '';
    position: absolute;
    top: 0;
    height: 100%;
    background: #ff5050;
    width: .53em;
  }
  .ribbon::before { right: calc(100% + .2em); box-shadow: -.74em 0 #ffdc26, -1.48em 0 #69f5ff; }
  .ribbon::after { left: calc(100% + .2em); box-shadow: .74em 0 #ffdc26, 1.48em 0 #69f5ff; }
  h1 {
    margin: 0;
    width: 100%;
    font: 400 1em/1 var(--display);
  }
  .transcript {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
  }
  svg { display: block; width: 100%; overflow: visible; }
  text { letter-spacing: .018em; }
  .lead, .punch {
    transform-box: fill-box;
    transform-origin: center;
    animation: call .22s cubic-bezier(.19, .89, .31, 1.28);
  }
  .punch {
    animation: punch calc(2 * var(--accent)) ease-out;
  }
  @keyframes call {
    from { transform: translateX(-12%) rotate(-4deg) scale(.88); }
  }
  @keyframes punch {
    0%, 30% { transform: scale(.68) rotate(5deg); opacity: 0; }
    50% { transform: scale(1.07); opacity: 1; }
    76% { transform: scale(.98); }
  }
  :global(.compact) .ribbon, :global(.compact) svg { display: none; }
  :global(.compact) .title-card {
    transform: rotate(-2deg);
    margin-bottom: 2cqw;
  }
  :global(.compact) .transcript {
    position: static;
    clip-path: none;
    font-size: clamp(1.5rem, 9cqw, 2.3rem);
    letter-spacing: .025em;
    -webkit-text-stroke: .16em var(--ink);
    paint-order: stroke;
    text-shadow: 0 .095em var(--ink);
  }
  .transcript span { color: var(--gold); }
</style>
