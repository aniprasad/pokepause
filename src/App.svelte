<script lang="ts">
  import { flushSync, onMount } from 'svelte'
  import wordmark from './art/wordmark.svg'
  import { clueFor } from './clues'
  import {
    DAY_MS, HINT_MS, ROUND_MS, scoreGuess, shareText, shouldShowHint, streak, utcDay, type Result, type Scores,
  } from './game'
  import { LEGACY_ROUND_MS, loadScores, saveScores } from './progress'
  import { isPokemon, legacyPuzzleFor, puzzleFor, puzzleNames, rosterId } from './roster'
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
  let misses = $state(0)
  let clue = $state('')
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
  // Scores saved before the shuffle used the old roster order and had no attempt count.
  const legacy = $derived(!!result && result.attempts === undefined)
  const atBuzzer = $derived(result?.elapsedMs === (legacy ? LEGACY_ROUND_MS : ROUND_MS))
  const puzzle = $derived(legacy ? legacyPuzzleFor(day) : puzzleFor(day, practice))
  const upcoming = $derived(result ? puzzleFor(day, practice + 1).art : puzzle.art)
  let prepared = $state('')
  let loadFailed = $state(false)
  let viewport = $state(window.visualViewport?.height ?? window.innerHeight)
  let keyboardOpen = $state(false)
  const round = $derived(onAir || !!result)
  const compact = $derived(viewport < 310 || (round && (viewport < 510 || (keyboardOpen && viewport < 600))))
  const supportsSound = typeof AudioContext !== 'undefined'
  let audio: AudioContext | undefined
  let soundtrack: ReturnType<typeof createSoundtrack> | undefined
  let soundOn = $state(false)
  let soundError = $state(false)
  const playCue = $derived(soundOn ? soundtrack?.play : undefined)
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
    if (onAir || prepared !== upcoming) return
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
      misses = 0
      clue = ''
      shareMessage = ''
      remaining = ROUND_MS
      deadline = Date.now() + ROUND_MS
    })
    field?.focus({ preventScroll: true })
    playCue?.('question')
  }

  function updateClock() {
    const previous = seconds
    remaining = Math.min(ROUND_MS, Math.max(0, deadline - Date.now()))
    if (!remaining) return submitGuess(ROUND_MS)
    if (seconds <= 3 && seconds < previous) playCue?.('tick')
    checkClue(ROUND_MS - remaining)
  }

  function checkClue(elapsed: number) {
    if (!clue && shouldShowHint(elapsed, guess, misses)) {
      clue = clueFor(puzzle)
      playCue?.('hint')
    }
  }

  function submitGuess(elapsed: number) {
    if (!playing) return
    const scored = scoreGuess(guess, puzzle.name, puzzleNames, elapsed, misses)
    if (!scored) {
      if (!guess.trim()) return
      misses++
      guess = ''
      field?.focus({ preventScroll: true })
      playCue?.('miss')
      checkClue(elapsed)
      return
    }

    phase = 'revealing'
    field?.blur()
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
    if (playing) field?.focus({ preventScroll: true })
    try {
      if (soundOn) {
        soundOn = false
        await soundtrack?.fadeOut()
        if (!soundOn) await audio?.suspend()
      } else {
        audio ??= new AudioContext()
        soundtrack ??= createSoundtrack(audio)
        soundOn = true
        soundtrack.play('on')
        await Promise.all([audio.resume(), soundtrack.ready])
      }
    } catch (error) {
      if (!(error instanceof DOMException || error instanceof TypeError)) throw error
      console.error('Could not play the soundtrack', error)
      soundOn = false
      soundError = true
      if (audio && audio.state !== 'closed') await audio.close()
      audio = undefined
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
  class={['page', { round, playing, revealing, compact, tiny: viewport < 310 }]}
  style:--height="{viewport}px"
  style:--accent="{ACCENT_MS}ms"
>
  <header inert={revealing}>
    <img class="wordmark" src={wordmark} alt="PokéPause" width="470" height="100" />
    {#if practice}<span class="mode">Practice</span>{/if}
    <div class="tools">
      <button
        class="icon sound"
        aria-label="Sound"
        title={!supportsSound || soundError ? 'Sound unavailable' : soundOn ? 'Mute sound' : 'Turn on music and sound'}
        aria-pressed={soundOn}
        disabled={soundError || !supportsSound}
        onclick={toggleSound}
      >
        <Icon name={soundOn ? 'sound' : 'mute'} />
        <span aria-hidden="true">Sound {soundOn ? 'on' : 'off'}</span>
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
    <div class="call" aria-live="polite" aria-atomic="true">
      {#key result ? puzzle.name : playing}
        <TitleCard name={result ? puzzle.name : undefined} {playing} />
      {/key}
    </div>
    <Spotlight {puzzle} {playing} revealed={!!result} />
    <section class="response" aria-label="Guess the silhouette">
      {#if playing}
        <div class="hint" role="status">
          {#if clue}<p class="clue"><Icon name="hint" /> {clue}</p>{/if}
        </div>
        <form
          class={['guess', { urgent: seconds <= 3 }]}
          onsubmit={(event) => {
            event.preventDefault()
            submitGuess(ROUND_MS + Date.now() - deadline)
          }}
        >
          <span class="countdown" role="timer" aria-label="{seconds} {seconds === 1 ? 'second' : 'seconds'} left">
            {seconds}<small>s</small>
          </span>
          <input
            bind:this={field}
            value={guess}
            size="1"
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
              // A delayed timer must not accept text entered after the buzzer.
              if (Date.now() >= deadline) submitGuess(ROUND_MS)
              else guess = event.currentTarget.value
            }}
          />
          <button class="primary" disabled={!guess.trim()} aria-label="Submit guess">
            <span>Guess</span> <Icon name="arrow" />
          </button>
          <span class="track" aria-hidden="true"><span style:scale="{remaining / ROUND_MS} 1"></span></span>
        </form>
        <div class="retry" role="status">
          {#if misses && !guess}<p>Not quite. Try again!</p>{/if}
        </div>
      {:else}
        <div class="feedback" inert={revealing}>
          {#if result}
            <p role="status" class="outcome">
              {#if result.solved}
                <Icon name="check" />
                {atBuzzer ? 'Right at the buzzer!' : `Got it in ${(result.elapsedMs / 1000).toFixed(1)}s!`}
              {:else}
                {atBuzzer ? "Time's up!" : 'Not quite!'}
              {/if}
              {#if result.attempts}
                <span>{result.attempts} {result.attempts === 1 ? 'guess' : 'guesses'}</span>
              {/if}
            </p>
          {/if}
          <div class="actions">
            {#if loadFailed}
              <button class="primary" onclick={() => prepare(upcoming)}>Retry picture</button>
            {:else}
              <button class="primary" disabled={prepared !== upcoming} aria-busy={prepared !== upcoming} onclick={start}>
                <Icon name={result ? 'again' : 'play'} />
                {!result ? "Play today's round" : practice ? 'Next round' : 'Practice'}
              </button>
            {/if}
            {#if result && practice}
              <button class="secondary" onclick={() => practice = 0}>Daily result</button>
            {:else if result}
              <button class="secondary" aria-label="Share daily result" onclick={share}>
                <Icon name="share" /> Share
              </button>
            {/if}
          </div>
          {#if !result}
            <p class="rules">{duration} seconds <span>·</span> Unlimited guesses</p>
          {/if}
        </div>
      {/if}
    </section>
  </main>
  {#if loadFailed || shareMessage || !canSave || soundError}
    <div class="notes">
      {#if loadFailed}<p role="alert">Couldn't load the next picture. Check your connection and try again.</p>{/if}
      {#if shareMessage}<p role="status">{shareMessage}</p>{/if}
      {#if !canSave}<p role="alert">Browser storage unavailable. New results won't be saved.</p>{/if}
      {#if soundError}<p role="alert">Sound is unavailable. You can keep playing muted.</p>{/if}
    </div>
  {/if}
</div>

<dialog bind:this={dialog} aria-labelledby="panel-title">
  <button class="icon close" aria-label="Close" onclick={() => dialog.close()}><Icon name="close" /></button>
  {#if panel === 'help'}
    <h2 id="panel-title">How to play</h2>
    <ol>
      <li>Press Play to see today's {isPokemon ? 'Pokémon' : 'animal'} silhouette.</li>
      <li>Guess as often as you like in <strong>{duration} seconds</strong>. A small typo is fine if the name is clear.</li>
      <li>After {HINT_MS / 1000} seconds, a clue appears if the box is empty or you've missed a guess.</li>
      <li>Press Enter or Guess to submit. The buzzer checks whatever's still in the box.</li>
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
