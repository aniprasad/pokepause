<script lang="ts">
  import { flushSync, onMount } from 'svelte'
  import logo from './art/logo.svg'
  import { DAY_MS, ROUND_MS, matchesGuess, shareText, streak, utcDay, type Result, type Scores } from './game'
  import { loadScores, saveScores } from './progress'
  import { isPokemon, puzzleFor, puzzleNames, rosterId } from './roster'
  import { ACCENT_MS, REVEAL_MS, createSoundtrack } from './sound'
  import Icon from './Icon.svelte'
  import Spotlight from './Spotlight.svelte'
  import TitleCard from './TitleCard.svelte'

  const duration = ROUND_MS / 1000
  let day = $state(utcDay())
  let scores = $state<Scores>({})
  let canSave = $state(true)
  let practice = $state(0)
  let practiceResult = $state<Result>()
  let phase = $state<'idle' | 'playing' | 'revealing'>('idle')
  const playing = $derived(phase === 'playing')
  const revealing = $derived(phase === 'revealing')
  const onAir = $derived(phase !== 'idle')
  let guess = $state('')
  let remaining = $state(ROUND_MS)
  const seconds = $derived(Math.ceil(remaining / 1000))
  let deadline = 0
  let field = $state<HTMLInputElement>()

  try {
    scores = loadScores()
  } catch (error) {
    if (!(error instanceof DOMException || error instanceof SyntaxError)) throw error
    canSave = false
  }

  const result = $derived(practice ? practiceResult : scores[day])
  const puzzle = $derived(puzzleFor(day, practice))
  const upcoming = $derived(result ? puzzleFor(day, practice + 1).art : puzzle.art)
  let prepared = $state('')
  let loadFailed = $state(false)
  let viewport = $state(window.visualViewport?.height ?? window.innerHeight)
  let keyboardOpen = $state(false)
  const compact = $derived(viewport < 300 || (viewport < 600 && (keyboardOpen || (onAir && viewport < 500))))
  const supportsSound = typeof AudioContext !== 'undefined'
  let audio = $state<AudioContext>()
  const playCue = $derived(audio && createSoundtrack(audio))
  let soundError = $state(false)
  let shareMessage = $state('')
  let dialog: HTMLDialogElement
  let panel = $state<'help' | 'stats'>('help')

  // Prepare the next picture before the user's tap, not on the clock.
  function prepare(source: string) {
    const image = new Image()
    loadFailed = false
    image.src = source
    image.decode().then(
      () => { if (upcoming === source) prepared = source },
      () => { if (upcoming === source) loadFailed = true },
    )
  }

  $effect(() => prepare(upcoming))

  function resize() {
    viewport = window.visualViewport?.height ?? window.innerHeight
    // Keep the reveal in the available space while the keyboard slides away.
    keyboardOpen = window.innerHeight - viewport > 48
  }

  onMount(() => {
    window.visualViewport?.addEventListener('resize', resize)
    return () => {
      window.visualViewport?.removeEventListener('resize', resize)
      void audio?.close()
    }
  })

  function refreshDay() {
    if (playing) {
      updateClock()
    } else if (!revealing && day !== utcDay()) {
      day = utcDay()
      practice = 0
      remaining = ROUND_MS
      shareMessage = ''
    }
  }

  $effect(() => {
    if (playing) {
      const timer = window.setInterval(updateClock, 50)
      return () => clearInterval(timer)
    }
    if (revealing) {
      const hold = window.setTimeout(() => phase = 'idle', REVEAL_MS)
      return () => clearTimeout(hold)
    }
    const untilTomorrow = (day + 1) * DAY_MS - Date.now()
    const rollover = window.setTimeout(refreshDay, Math.max(1000, untilTomorrow))
    return () => clearTimeout(rollover)
  })

  function start() {
    if (day !== utcDay()) {
      refreshDay()
      return
    }
    // Mobile keyboards need focus inside the original click, not after an await.
    flushSync(() => {
      if (result) practice++
      practiceResult = undefined
      phase = 'playing'
      guess = ''
      shareMessage = ''
      remaining = ROUND_MS
      deadline = Date.now() + ROUND_MS
    })
    field?.focus({ preventScroll: true })
    playCue?.('question')
  }

  function updateClock() {
    const previous = seconds
    remaining = Math.max(0, deadline - Date.now())
    if (!remaining) finish()
    else if (seconds <= 3 && seconds < previous) playCue?.('tick')
  }

  function finish() {
    if (!playing) return
    phase = 'revealing'
    field?.blur()
    const scored = {
      solved: matchesGuess(guess, puzzle.name, puzzleNames),
      elapsedMs: Math.min(ROUND_MS, Math.max(0, ROUND_MS + Date.now() - deadline)),
    }
    if (practice) {
      practiceResult = scored
    } else {
      scores[day] = scored
      if (canSave) {
        try {
          saveScores(scores)
        } catch (error) {
          if (!(error instanceof DOMException)) throw error
          canSave = false
        }
      }
    }
    playCue?.('answer')
  }

  function showPanel(next: 'help' | 'stats') {
    panel = next
    dialog.showModal()
  }

  async function toggleSound() {
    try {
      if (audio) {
        await audio.close()
        audio = undefined
      } else {
        const context = new AudioContext()
        await context.resume()
        audio = context
        playCue?.('on')
      }
    } catch (error) {
      if (!(error instanceof DOMException)) throw error
      soundError = true
    }
  }

  async function share() {
    if (!result) return
    const text = shareText(day, result)
    try {
      if (navigator.share) {
        await navigator.share({ text })
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(text)
        shareMessage = 'Result copied!'
      } else {
        shareMessage = text
      }
    } catch (error) {
      if (!(error instanceof DOMException)) throw error
      if (error.name !== 'AbortError') shareMessage = `Copy your result:\n${text}`
    }
  }
</script>

<svelte:window onresize={resize} onfocus={refreshDay} />
<svelte:document onvisibilitychange={refreshDay} />

<div
  class={['page', { round: onAir || !!result, 'on-air': onAir, revealing, compact, tiny: viewport < 290 }]}
  style:--height="{viewport}px"
  style:--accent="{ACCENT_MS}ms"
>
  <header inert={revealing}>
    <div class="wordmark">
      <img src={logo} alt="" width="54" height="54" />
      <span>Poké<span>Pause</span></span>
    </div>
    <div class="tools">
      <button
        class="icon sound"
        aria-label="Sound"
        title={!supportsSound || soundError ? 'Sound unavailable' : audio ? 'Mute sound' : 'Turn on music and sound'}
        aria-pressed={!!audio}
        disabled={soundError || !supportsSound}
        onclick={toggleSound}
      >
        <Icon name={audio ? 'sound' : 'mute'} />
        <span aria-hidden="true">Sound {audio ? 'on' : 'off'}</span>
      </button>
      {#if !onAir}
        <button class="icon" aria-label="Daily stats" title="Daily stats" onclick={() => showPanel('stats')}>
          <Icon name="stats" />
        </button>
        <button class="icon" aria-label="How to play" title="How to play" onclick={() => showPanel('help')}>
          <Icon name="help" />
        </button>
      {/if}
    </div>
  </header>

  <main>
    {#if !result && !playing}
      <div class="tune" aria-hidden="true"><span>CH 15</span></div>
    {/if}
    <Spotlight {puzzle} {playing} revealed={!!result} />
    <section aria-label="Guess the silhouette">
      <div aria-live="polite" aria-atomic="true">
        {#key result ? puzzle.name : playing}
          <TitleCard name={result ? puzzle.name : undefined} {playing} />
        {/key}
      </div>

      <div class="response">
        {#if playing}
          <form class="guess" onsubmit={(event) => { event.preventDefault(); finish() }}>
            <span class={['countdown', { urgent: seconds <= 3 }]} role="timer" aria-label="{seconds} seconds left">{seconds}s</span>
            <input
              bind:this={field}
              aria-label="Your guess"
              placeholder="Your guess"
              autocomplete="off"
              autocapitalize="off"
              autocorrect="off"
              spellcheck="false"
              enterkeyhint="go"
              maxlength="60"
              required
              oninput={(event) => {
                if (Date.now() >= deadline) finish()
                else guess = event.currentTarget.value
              }}
            />
            <button class="primary" disabled={!guess.trim()} aria-label="Submit guess">
              <span>Guess</span> <Icon name="arrow" />
            </button>
          </form>
        {:else}
          <div class="feedback" inert={revealing}>
            {#if result}
              <p role="status">
                {#if result.solved}
                  {result.elapsedMs === ROUND_MS ? 'You got it at the buzzer!' : `You got it in ${(result.elapsedMs / 1000).toFixed(1)} seconds!`}
                {:else}
                  {result.elapsedMs === ROUND_MS ? "Time's up!" : 'Not quite!'} {practice ? 'Try another one.' : 'New mystery tomorrow.'}
                {/if}
              </p>
            {:else}
              <p>One guess. {duration} seconds.</p>
            {/if}
            <div class="actions">
              {#if loadFailed}
                <button class="primary" onclick={() => prepare(upcoming)}><span>Retry picture</span></button>
              {:else}
                <button class="primary" disabled={prepared !== upcoming} aria-busy={prepared !== upcoming} onclick={start}>
                  <Icon name={result ? 'again' : 'play'} />
                  <span>{!result ? 'Play now' : practice ? 'Next round' : 'Practice'}</span>
                </button>
              {/if}
              {#if result && practice}
                <button class="secondary" onclick={() => practice = 0}>Daily result</button>
              {:else if result}
                <button class="secondary share" aria-label="Share daily result" onclick={share}>
                  <Icon name="share" /> Share
                </button>
              {/if}
            </div>
            {#if loadFailed}<p role="alert" class="note">Couldn't load the next picture. Check your connection and try again.</p>{/if}
            {#if shareMessage}<p role="status" class="note">{shareMessage}</p>{/if}
          </div>
        {/if}
      </div>
      {#if !canSave}<p role="alert" class="note">Browser storage unavailable. New results won't be saved.</p>{/if}
      {#if soundError}<p role="alert" class="note">Sound is unavailable in this browser.</p>{/if}
    </section>
  </main>
</div>

<dialog bind:this={dialog} aria-labelledby="panel-title">
  <button class="icon close" aria-label="Close" onclick={() => dialog.close()}><Icon name="close" /></button>
  {#if panel === 'help'}
    <h2 id="panel-title">How to play</h2>
    <ol>
      <li>Press Play now to see today's {isPokemon ? 'Pokémon' : 'animal'} silhouette.</li>
      <li>Type one guess in <strong>{duration} seconds</strong>. A small typo is fine if the name is clear.</li>
      <li>Submit early or let the buzzer check what's in the box.</li>
    </ol>
    {#if isPokemon}
      <p>
        All {puzzleNames.length} {rosterId === 'gen1-6' ? 'Pokémon from Generations I–VI' : 'Kanto Pokémon'} are in play.
        For Nidoran, add F or M.
      </p>
    {/if}
    <p>The daily puzzle changes at midnight UTC. Practice as much as you like without changing your daily score.</p>
  {:else}
    <h2 id="panel-title">Daily stats</h2>
    <dl>
      <div><dt>Played</dt><dd>{Object.keys(scores).length}</dd></div>
      <div><dt>Solved</dt><dd>{Object.values(scores).filter(score => score?.solved).length}</dd></div>
      <div><dt>Streak</dt><dd>{streak(scores, day)}</dd></div>
    </dl>
    <p>{canSave ? 'Stats stay in this browser.' : 'Storage unavailable. Stats last only while this page is open.'} Practice rounds don't count.</p>
  {/if}
</dialog>
