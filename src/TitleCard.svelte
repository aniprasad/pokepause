<script lang="ts">
  import { isPokemon, rosterId } from './roster'

  const ribbon = {
    'gen1-6': 'Daily · Gen I–VI',
    kanto: 'Daily · Kanto',
    animals: 'Daily challenge',
  }[rosterId]

  let { name, playing }: { name?: string; playing: boolean } = $props()
  const article = $derived(name && /^[aeiou]/i.test(name) ? 'an' : 'a')
  const lead = $derived(!name ? "Who's that" : isPokemon ? "It's" : `It's ${article}`)
  const punch = $derived(name ? `${name}!` : isPokemon ? 'Pokémon?' : 'Animal?')
</script>

<div class={['title-card', { opener: !name && !playing, pokemon: isPokemon }]}>
  {#if !name && !playing}
    <span class="ribbon">{ribbon}</span>
  {/if}
  <h1 style:--letters={isPokemon ? punch.length : undefined}>
    <span class="lead">{lead}</span>
    <span class={['punch', { long: !isPokemon && name && name.length >= 7 }]}>{punch}</span>
  </h1>
</div>

<style>
  .title-card {
    transform: rotate(-4deg);
    margin-bottom: 6cqw;
  }
  .opener {
    display: grid;
    justify-items: center;
    transform: rotate(-5deg);
    margin-bottom: 4cqw;
  }
  .ribbon {
    position: relative;
    background: var(--ink);
    color: var(--cream);
    font: 1000 clamp(.72rem, 3.1cqw, 1.3rem)/1 'Nunito Variable', sans-serif;
    padding: .44em 1em .41em;
    margin-bottom: 3cqw;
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
    font: 400 16cqw/.99 var(--label);
    letter-spacing: -.025em;
    word-spacing: .06em;
    white-space: nowrap;
    color: #fffdf1;
  }
  h1 span {
    display: block;
    -webkit-text-stroke: .105em var(--ink);
    paint-order: stroke;
    text-shadow: -.025em .06em var(--ink);
  }
  .lead { animation: call .22s cubic-bezier(.19, .89, .31, 1.28); }
  .punch {
    color: var(--gold);
    font-size: min(27cqw, 174cqw / var(--letters, 1));
    line-height: 27cqw;
    animation: punch calc(2 * var(--accent)) ease-out;
  }
  .long { font-size: 24cqw; }
  .opener h1 {
    font: 400 19cqw/.97 var(--display);
    letter-spacing: .015em;
  }
  .opener .punch { font-size: min(31cqw, 192cqw / var(--letters, 1)); line-height: inherit; }
  .opener.pokemon .lead { margin-bottom: 4cqw; }
  @keyframes call {
    from { transform: translateX(-9%) rotate(-4deg) scale(.88); }
  }
  @keyframes punch {
    0%, 30% { transform: scale(.68) rotate(5deg); opacity: 0; }
    50% { transform: scale(1.05); opacity: 1; }
    76% { transform: scale(.98); }
  }
  :global(.compact) .ribbon { display: none; }
  :global(.compact) .title-card { transform: rotate(-2deg); margin-bottom: 2cqw; }
  :global(.compact) h1 { font-size: clamp(1.25rem, 9cqw, 2.3rem); }
  :global(.compact) h1 span { display: inline-block; font-size: inherit; line-height: inherit; }
  :global(.compact) .punch { margin-left: .1em; }
</style>
