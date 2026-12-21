<script lang="ts">
  let { name, practice }: { name?: string; practice: boolean } = $props()
  const lead = $derived(name ? `It's ${/^[aeiou]/i.test(name) ? 'an' : 'a'}` : "Who's that")
  const punch = $derived(name ? `${name}!` : 'Animal?')
</script>

<div class="title-card">
  <span class="ribbon">{practice ? 'Practice' : 'Daily challenge'}</span>
  {#key name}
    <h1>
      <span class="visually-hidden">{lead} {punch.toLowerCase()}</span>
      <svg viewBox="0 0 620 308" text-anchor="middle" stroke-linejoin="round" aria-hidden="true">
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
        <g stroke="var(--ink)" fill="var(--ink)" stroke-width="26">
          <use href="#lead" x="-5" y="10" />
          <use href="#punch" x="-5" y="14" />
        </g>
        <g stroke="var(--ink)" paint-order="stroke">
          <use href="#lead" fill="url(#cream)" stroke-width="20" />
          <use href="#punch" fill="url(#gold)" stroke-width="24" />
        </g>
      </svg>
    </h1>
  {/key}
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
    animation: land .36s cubic-bezier(.19, .89, .31, 1.28);
  }
  svg { display: block; width: 100%; overflow: visible; }
  text { letter-spacing: .018em; }
  @keyframes land {
    from { transform: translate(-4%, 6%) scale(.85) rotate(-4deg); }
  }
</style>
