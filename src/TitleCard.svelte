<script lang="ts">
  import { isPokemon } from './roster'

  let { name, playing }: { name?: string; playing: boolean } = $props()
  const article = $derived(name && /^[aeiou]/i.test(name) ? 'an' : 'a')
  const lead = $derived(!name ? "Who's that" : isPokemon ? "It's" : `It's ${article}`)
  const subject = $derived(name ?? (isPokemon ? 'Pokémon' : 'Animal'))
</script>

<h1 class={['title-card', { opener: !playing && !name }]} style:--letters={subject.length + 1}>
  <span class="lead">{lead}</span>
  <span class="punch">{subject}<span>{name ? '!' : '?'}</span></span>
</h1>

<style>
  h1 {
    display: grid;
    justify-items: center;
    margin: 0;
    color: var(--cream);
    font: 400 9cqw/1.05 var(--display);
    letter-spacing: -.025em;
    word-spacing: .09em;
    white-space: nowrap;
    transform: rotate(-3deg) skew(-8deg);
    -webkit-text-stroke: .11em var(--ink);
    paint-order: stroke fill;
    text-shadow: .015em .065em var(--ink);
  }
  .lead {
    position: relative;
    animation: call var(--accent) ease-out;
  }
  .opener .lead::before, .opener .lead::after {
    content: '';
    position: absolute;
    top: 19%;
    right: calc(100% + .32em);
    width: .78em;
    height: .83em;
    background: var(--gold);
    clip-path: polygon(19% 0, 100% 44%, 8% 25%, 19% 0, 8% 25%, 92% 65%, 0 85%, 0 59%, 92% 65%, 8% 25%);
  }
  .opener .lead::after {
    right: auto;
    left: calc(100% + .32em);
    scale: -1 1;
  }
  .punch {
    color: var(--gold);
    font-size: min(15.3cqw, 120cqw / var(--letters));
    line-height: 1.18;
    -webkit-text-stroke-width: .092em;
    animation: land var(--accent) cubic-bezier(.2, .85, .32, 1.2) backwards;
  }
  .punch span { color: #ff6849; margin-left: .04em; }
  :global(.revealing) .punch { animation-delay: var(--accent); }
  @keyframes call { from { opacity: 0; transform: translateY(-.16em); } }
  @keyframes land { from { opacity: 0; transform: translateY(.12em) scale(.89); } }
  :global(.compact) h1 {
    display: block;
    font-size: min(6.9cqw, 81cqw / var(--letters), 1.85rem);
    transform: skew(-6deg);
  }
  :global(.compact) .punch { display: inline-block; font-size: inherit; margin-left: .3em; }
  :global(.compact) .lead::before, :global(.compact) .lead::after { display: none; }
</style>
