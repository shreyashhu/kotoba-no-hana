import React, { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import {
  RotateCcw,
  Pause,
  Play,
  Scan,
  PenLine,
  X,
  ArrowRight,
  Maximize2,
  Minimize2,
  Shuffle,
  Palette,
  Check,
  Waves,
  Tornado,
  Magnet,
  Wind,
  Heart,
  ChevronDown,
} from 'lucide-react'
import { garden, names } from './garden'
import './style.css'

const tones = ['#ffa1c2', '#ff9cae', '#d5b1ff', '#ffc977', '#ffaccb']
const inks = [
  ['Natural', null],
  ['Peony', '#ff668f'],
  ['Wisteria', '#b695ff'],
  ['Sky', '#66caff'],
  ['Honey', '#ffb349'],
  ['Pearl', '#fff0df'],
]
const prompts = [
  'You feel like home',
  'Always, in every lifetime',
  '君に会えてよかった',
  'You are my sunshine',
  'My favorite person',
  'To the moon and back',
]

function Blossom({ i }) {
  return (
    <svg
      viewBox="-16 -16 32 32"
      width="29"
      height="29"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.2"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {i === 0 ? (
        [-60, -30, 0, 30, 60].map((a) => (
          <path key={a} transform={'rotate(' + a + ' 0 9)'} d="M0 9Q-9 1 0 -13Q9 1 0 9Z" />
        ))
      ) : i === 1 ? (
        <path d="M-1 2Q-8 -5 0 -6T6 2Q3 9 -5 5T-10 -6Q-5 -14 5 -10T10 6Q6 15 -5 11T-13 -4Q-13 -12 -4 -12Q6 -16 10 -8Q17 -3 12 5Q11 13 2 13M-3 -1Q2 -5 3 0T-2 3" />
      ) : i === 4 ? (
        <path d="M-11 -10Q-10 7 0 7T11 -10Q-1 -6 -2 6M-11 -10Q-5 -8 0 -2M-6 -7L0 -13L6 -7M0 7V15Q2 10 9 10Q6 15 0 15" />
      ) : (
        <>
          {Array.from({ length: i === 2 ? 8 : 12 }, (_, j) => (
            <ellipse
              key={j}
              cx="0"
              cy="-8"
              rx={i === 2 ? 3 : 2.7}
              ry="6"
              transform={'rotate(' + j * (i === 2 ? 45 : 30) + ')'}
            />
          ))}
          <circle r={i === 2 ? 3 : 7} />
        </>
      )}
    </svg>
  )
}

function Message({ message, onSave, dialog, tone }) {
  const [draft, set] = useState(''),
    field = useRef(),
    sample = useRef(0)
  const phrase = draft.trim() || 'I love you'
  const preview = Array.from(phrase).slice(0, 42).join('')
  const line = (preview + '   ✧   ').repeat(12)
  function edit() {
    set(message)
    dialog.current.showModal()
    field.current.focus()
  }
  return (
    <>
      <button className="write" onClick={edit}>
        <PenLine size={15} />
        {message ? 'Edit words' : 'Your words'}
      </button>
      <dialog
        ref={dialog}
        aria-labelledby="prompt"
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current.close()
        }}
      >
        <form
          onSubmit={(e) => {
            e.preventDefault()
            if (draft.trim()) onSave(draft.trim())
          }}
        >
          <button
            type="button"
            className="close icon"
            aria-label="Close"
            onClick={() => dialog.current.close()}
          >
            <X />
          </button>
          <svg className="ribbon" viewBox="0 0 480 100" aria-hidden="true">
            <defs>
              <path id="curve" d="M-15 47 C115 -35 325 155 510 16" />
            </defs>
            {[0, 1, 2].map((i) => (
              <text
                key={i}
                fill={tone}
                opacity={[0.23, 1, 0.35][i]}
                dy={(i - 1) * 18}
                fontSize="16"
                fontStyle="italic"
              >
                <textPath href="#curve" startOffset={-16 * i}>
                  {line}
                </textPath>
              </text>
            ))}
          </svg>
          <h1 id="prompt">
            What should <em>bloom?</em>
          </h1>
          <label htmlFor="words">Your words will form every petal, leaf and stem.</label>
          <div className="paper">
            <textarea
              ref={field}
              id="words"
              dir="auto"
              placeholder="A name, a wish, a little love note…"
              maxLength={280}
              value={draft}
              onChange={(e) => set(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
                  e.preventDefault()
                  e.currentTarget.form.requestSubmit()
                }
              }}
            />
            <div className="row">
              <button
                type="button"
                onClick={() => {
                  set(prompts[sample.current++ % prompts.length])
                  field.current.focus()
                }}
              >
                <Shuffle size={14} />
                Inspire me
              </button>
              <small>{draft.length} / 280</small>
            </div>
          </div>
          <div className="actions">
            <button type="button" onClick={() => onSave('')}>
              Original phrases
            </button>
            <button className="bloom" disabled={!draft.trim()}>
              Make it bloom <ArrowRight size={16} />
            </button>
          </div>
        </form>
      </dialog>
    </>
  )
}

const effects = [
  ['Ripple', Waves],
  ['Swirl', Tornado],
  ['Magnet', Magnet],
  ['Breeze', Wind],
  ['Heart', Heart],
]
function App() {
  const menu = useRef()
  const guide = useRef()
  const [effect, select] = useState(0)
  const [label, Icon] = effects[effect]
  const host = useRef(),
    api = useRef(),
    dialog = useRef(),
    palette = useRef()
  const [message, setMessage] = useState(''),
    [time, setTime] = useState(0),
    [playing, play] = useState(true),
    [kind, choose] = useState(1)
  const [ink, color] = useState(0),
    [speed, pace] = useState(1),
    [clean, hide] = useState(false),
    [open, show] = useState(false)
  const tone = inks[ink][1] || tones[kind]
  function bloom(text) {
    setMessage(text)
    api.current.message(text)
    play(true)
    dialog.current.close()
  }
  useEffect(() => {
    const dispose = garden(host.current, api, setTime, guide.current)
    function keys(e) {
      if (dialog.current.open || e.ctrlKey || e.metaKey) return
      if (e.key.toLowerCase() === 'r') {
        api.current.replay()
        play(true)
      }
      if (e.key === 'Escape') {
        api.current.cancelAim()
        hide(false)
        show(false)
      }
    }
    function outside(e) {
      if (!palette.current?.contains(e.target) && !menu.current?.contains(e.target)) show(false)
    }
    window.addEventListener('keydown', keys)
    window.addEventListener('pointerdown', outside)
    return () => {
      window.removeEventListener('keydown', keys)
      window.removeEventListener('pointerdown', outside)
      dispose()
    }
  }, [])
  const pause = (v) => {
    play(v)
    api.current.play(v)
  }
  const stage =
    time < 3
      ? 'Gather'
      : time < 4.35
        ? 'Bud'
        : time < [7.95, 8.8, 6.8, 8.22, 8.94][kind]
          ? ['Unfold', 'Unwind', 'Sweep', 'Ruffle', 'Unwrap'][kind]
          : 'Bloom'
  return (
    <main className={clean ? 'clean' : ''} style={{ '--tone': tone }}>
      <div ref={host} className="scene">
        <div ref={guide} hidden className="aim" aria-hidden="true"><i /></div>
      </div>
      <header>
        <div className="brand">
          <strong>言葉の花</strong>
          <small>Kotoba no Hana</small>
        </div>
        <div className="tools">
          <div ref={menu} className="effects">
            <button
              className="trigger"
              title="Tap effects"
              aria-label={'Tap effect: ' + label}
              aria-expanded={open === 'effects'}
              onClick={() => show(open === 'effects' ? false : 'effects')}
            >
              <Icon size={16} />
              <span>{label}</span>
              <ChevronDown size={13} />
            </button>
            {open === 'effects' && (
              <div className="tray" role="group" aria-label="Tap effects">
                <small>Tap effects</small>
                {effects.map(([name, Symbol], i) => (
                  <button
                    key={name}
                    aria-pressed={effect === i}
                    onClick={() => {
                      select(i)
                      show(false)
                      api.current.effect(i)
                      menu.current.querySelector('.trigger').focus({ preventScroll: true })
                    }}
                  >
                    <Symbol size={17} />
                    {name}
                    {effect === i && <Check size={15} />}
                  </button>
                ))}
              </div>
            )}
          </div>
          <div ref={palette} className="palette">
            <button
              className="icon"
              title="Petal color"
              aria-label="Petal color"
              aria-expanded={open === 'color'}
              onClick={() => show(open === 'color' ? false : 'color')}
            >
              <Palette />
            </button>
            {open === 'color' && (
              <div className="tray">
                <div className="row">
                  Petal color <em>{inks[ink][0]}</em>
                </div>
                <div className="row">
                  {inks.map(([name, hex], i) => (
                    <button
                      key={name}
                      title={name}
                      aria-label={name}
                      aria-pressed={ink === i}
                      style={{
                        background:
                          hex || 'conic-gradient(#ff91a9,#ffdc7f,#9ad9ff,#cd98ff,#ff91a9)',
                      }}
                      onClick={() => {
                        color(i)
                        api.current.color(hex)
                      }}
                    >
                      {ink === i && <Check size={15} />}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
          <Message {...{ message, dialog, tone }} onSave={bloom} />
        </div>
        <button
          className="icon focus"
          title={clean ? 'Show controls' : 'Hide controls'}
          aria-label={clean ? 'Show controls' : 'Hide controls'}
          onClick={() => hide(!clean)}
        >
          {clean ? <Minimize2 /> : <Maximize2 />}
        </button>
      </header>
      <footer>
        <nav aria-label="Flower">
          {names.map((name, i) => (
            <button
              key={name}
              style={{ '--petal': inks[ink][1] || tones[i] }}
              aria-pressed={i === kind}
              onClick={() => {
                choose(i)
                play(true)
                api.current.choose(i)
              }}
            >
              <Blossom i={i} />
              {name}
            </button>
          ))}
        </nav>
        <section>
          <button
            className="icon"
            title="Replay (R)"
            aria-label="Replay"
            onClick={() => {
              api.current.replay()
              play(true)
            }}
          >
            <RotateCcw />
          </button>
          <button
            className="icon play"
            title={playing ? 'Pause' : 'Play'}
            aria-label={playing ? 'Pause' : 'Play'}
            onClick={() => pause(!playing)}
          >
            {playing ? <Pause /> : <Play />}
          </button>
          <span className="stage">{stage}</span>
          <input
            type="range"
            min="0"
            max="10"
            step=".01"
            aria-label="Bloom timeline"
            style={{ '--progress': time * 10 + '%' }}
            value={time}
            onChange={(e) => {
              pause(false)
              api.current.seek(+e.target.value)
            }}
          />
          <button
            className="speed"
            title="Playback speed"
            aria-label={'Playback speed ' + speed + 'x'}
            onClick={() => {
              const v = speed === 1 ? 1.5 : speed === 1.5 ? 0.5 : 1
              pace(v)
              api.current.speed(v)
            }}
          >
            {speed}×
          </button>
          <button
            className="icon"
            title="Reset view"
            aria-label="Reset view"
            onClick={() => api.current.reset()}
          >
            <Scan />
          </button>
        </section>
        <small>
          {effect === 3 ? 'Tap a start point, then a destination · Esc to cancel' :
            effect === 2 ? 'Tap several spots to pull words toward each one' :
            effect === 4 ? 'Tap anywhere to gather the flower into a heart' :
            <>Tap for <em>{label}</em></>}　·　Hold to scatter　·　Drag to orbit　·　Scroll or pinch to zoom
        </small>
      </footer>
    </main>
  )
}
createRoot(document.getElementById('root')).render(<App />)
