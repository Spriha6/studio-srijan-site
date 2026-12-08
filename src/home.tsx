/**
 * Home page: five sections, anchored on the studio's three principles.
 *
 * 01 Introduction · 02 Creativity · 03 Clarity · 04 Commitment · 05 Contact
 *
 * Each section is a sheet with a folder tab; the intro stays put while the next sheet slides
 * over it. The three principles are set in split-flap type. All the detail (every service,
 * register and profile) lives on the Portfolio, Services, About and Team pages, which these
 * sections link to.
 */
import { useEffect, useRef, useState } from 'react'
import type { CSSProperties, KeyboardEvent, ReactNode, Ref } from 'react'
import { Link } from 'react-router-dom'
import { SectionIndex } from './folders'
import {
  clarity,
  commitmentOverview,
  projects,
  studio,
} from './content'
import './folders.css'
import './home.css'

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** True once the element has come into view (and stays true). */
function useInView<T extends Element>(threshold = 0.3) {
  const ref = useRef<T>(null)
  const [inView, setInView] = useState(false)
  useEffect(() => {
    const element = ref.current
    if (!element || inView) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true)
          observer.disconnect()
        }
      },
      { threshold },
    )
    observer.observe(element)
    return () => observer.disconnect()
  }, [inView, threshold])
  return [ref, inView] as const
}

// ---------------------------------------------------------------------------
// Split-flap type
// ---------------------------------------------------------------------------

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'

/** Centre a word in a fixed number of cells, so boards keep their width as words change. */
const pad = (word: string, length: number) => {
  const space = Math.max(0, length - word.length)
  const left = Math.floor(space / 2)
  return ' '.repeat(left) + word + ' '.repeat(space - left)
}

/**
 * A word on a split-flap board. When `play` turns true (or the word changes), each cell
 * flicks through letters and settles left to right. Screen readers get the plain word.
 */
export function SplitFlap({ word, play = true, cells, tone = 'ink' }: { word: string; play?: boolean; cells?: number; tone?: 'ink' | 'paper' }) {
  const target = pad(word.toUpperCase(), cells ?? word.length)
  const [shown, setShown] = useState(() => (reducedMotion() ? target : ' '.repeat(target.length)))

  useEffect(() => {
    if (!play) return
    if (reducedMotion()) {
      setShown(target)
      return
    }
    let tick = 0
    const settleAt = (index: number) => 3 + index * 2
    const timer = window.setInterval(() => {
      tick += 1
      setShown((previous) =>
        [...target]
          .map((char, index) => {
            if (tick >= settleAt(index)) return char
            if (char === ' ' && previous[index] === ' ') return ' '
            return LETTERS[Math.floor(Math.random() * LETTERS.length)]
          })
          .join(''),
      )
      if (tick >= settleAt(target.length)) window.clearInterval(timer)
    }, 50)
    return () => window.clearInterval(timer)
  }, [target, play])

  return (
    <span className={`flap-board flap-board--${tone}`}>
      <span className="sr-only">{word}</span>
      <span className="flap-board__cells" aria-hidden="true">
        {[...shown].map((char, index) => (
          <span key={index} className={`flap${char === ' ' ? ' is-blank' : ''}`}>
            {/* Re-keyed on every change so the flip plays again. */}
            <span key={char} className="flap__char">
              {char === ' ' ? ' ' : char}
            </span>
          </span>
        ))}
      </span>
    </span>
  )
}

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------

// The introduction isn't numbered; numbering starts at Creativity.
const SECTIONS = [
  { id: 'introduction', no: '', title: 'Introduction' },
  { id: 'creativity', no: '01', title: 'Creativity' },
  { id: 'clarity', no: '02', title: 'Clarity' },
  { id: 'commitment', no: '03', title: 'Commitment' },
  { id: 'contact', no: '04', title: 'Contact' },
]

/** The numbered sections, for the floating index and the "01 / 04" counters. */
const NUMBERED = SECTIONS.filter((section) => section.no)
const ofTotal = (no: string) => `${no} / ${String(NUMBERED.length).padStart(2, '0')}`

const PRINCIPLES = [
  { id: 'creativity', word: 'Creativity' },
  { id: 'clarity', word: 'Clarity' },
  { id: 'commitment', word: 'Commitment' },
]

function scrollToId(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'start' })
}

export function HomeSections() {
  return (
    <div className="home">
      <Intro />
      <Creativity />
      <Clarity />
      <Commitment />
      {/* 04 Contact is the site footer (id="contact"), which follows this page. */}
      <SectionIndex items={NUMBERED} container="body" label="Sections" onGo={scrollToId} dark={['clarity', 'contact']} />
    </div>
  )
}

/** A section sheet with its folder tab. */
function Sheet({
  id,
  index,
  dark = false,
  className = '',
  children,
  sheetRef,
}: {
  id: string
  index: number
  dark?: boolean
  className?: string
  children: ReactNode
  sheetRef?: Ref<HTMLElement>
}) {
  const section = SECTIONS[index]
  return (
    <section
      id={id}
      ref={sheetRef}
      className={`h-sheet${dark ? ' h-sheet--dark' : ''} ${className}`}
      style={{ '--i': index } as CSSProperties}
      aria-labelledby={`${id}-title`}
    >
      {index > 0 && (
        <span className="h-tab" aria-hidden="true">
          <span>{section.no}</span> {section.title}
        </span>
      )}
      {children}
    </section>
  )
}

function Heading({ id, word, message, play, dark = false }: { id: string; word: string; message: string; play: boolean; dark?: boolean }) {
  const index = SECTIONS.findIndex((section) => section.id === id)
  return (
    <header className="h-head">
      <p className="h-head__no">
        {ofTotal(SECTIONS[index].no)}
      </p>
      <h2 id={`${id}-title`} className="h-head__word">
        <SplitFlap word={word} play={play} tone={dark ? 'paper' : 'ink'} />
      </h2>
      <p className="h-head__message">{message}</p>
    </header>
  )
}

// ---------------------------------------------------------------------------
// 01 Introduction
// ---------------------------------------------------------------------------

const delhiTime = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', hour12: false })

/** A small dial whose hands show the current time in New Delhi (IST). */
function DelhiClock() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 15_000)
    return () => window.clearInterval(timer)
  }, [])
  const time = delhiTime.format(now)
  const [hours, minutes] = time.split(':').map(Number)
  const minuteAngle = minutes * 6
  const hourAngle = (hours % 12) * 30 + minutes / 2
  return (
    <time className="h-clock" dateTime={time} aria-label={`Local time in New Delhi: ${time}`}>
      <svg className="h-clock__dial" viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="10.5" />
        <path d="M12 3v1.6M21 12h-1.6M12 21v-1.6M3 12h1.6" />
        <line x1="12" y1="12" x2="12" y2="6.8" transform={`rotate(${hourAngle} 12 12)`} />
        <line x1="12" y1="12" x2="12" y2="4.6" transform={`rotate(${minuteAngle} 12 12)`} />
      </svg>
    </time>
  )
}

const INTRO_IMAGE = projects.find((project) => project.slug === 'noida-contemporary-residence') ?? projects[0]
const CYCLE_MS = 3200

function Intro() {
  const ref = useRef<HTMLElement>(null)
  const [word, setWord] = useState(0)
  const [paused, setPaused] = useState(reducedMotion)

  // Scroll progress through the intro (0 → 1), for the sheet sliding away.
  useEffect(() => {
    const element = ref.current
    if (!element || reducedMotion()) return
    let frame = 0
    const update = () => {
      frame = 0
      const progress = Math.min(1, Math.max(0, window.scrollY / Math.max(1, element.offsetHeight)))
      element.style.setProperty('--p', progress.toFixed(3))
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', schedule, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', schedule)
    }
  }, [])

  // The board cycles through the three principles until the visitor pauses it or picks one.
  useEffect(() => {
    if (paused) return
    const timer = window.setInterval(() => setWord((current) => (current + 1) % PRINCIPLES.length), CYCLE_MS)
    return () => window.clearInterval(timer)
  }, [paused])

  return (
    <Sheet id="introduction" index={0} className="h-intro" sheetRef={ref}>
      <div className="h-intro__grid">
        <div className="h-intro__text">
          <p className="label h-intro__label">
            New Delhi · Since {studio.founded}
            <DelhiClock />
          </p>
          <h1 id="introduction-title" className="display h-intro__title">
            {/* "Designing Lifestyle, Building Trust": one phrase per line. */}
            {studio.tagline.split(', ').map((line, index, lines) => (
              <span key={line} className="h-intro__line">
                {line}
                {index < lines.length - 1 ? ',' : '.'}
              </span>
            ))}
          </h1>
          <p className="h-intro__lead">{studio.description}</p>

          <div className="h-board">
            <SplitFlap word={PRINCIPLES[word].word} cells={10} />
            <div className="h-board__row">
              <ol className="h-board__words">
                {PRINCIPLES.map((principle, index) => (
                  <li key={principle.id}>
                    <a
                      href={`#${principle.id}`}
                      className={index === word ? 'is-current' : undefined}
                      onMouseEnter={() => {
                        setPaused(true)
                        setWord(index)
                      }}
                      onFocus={() => {
                        setPaused(true)
                        setWord(index)
                      }}
                      onClick={(event) => {
                        event.preventDefault()
                        scrollToId(principle.id)
                      }}
                    >
                      <span className="h-board__no">0{index + 1}</span> {principle.word}
                    </a>
                  </li>
                ))}
              </ol>
              <button
                type="button"
                className="h-board__toggle"
                onClick={() => setPaused((value) => !value)}
                aria-label={paused ? 'Play the principles board' : 'Pause the principles board'}
              >
                <span aria-hidden="true">{paused ? '▶' : '❚❚'}</span>
              </button>
            </div>
          </div>
        </div>

        <figure className="h-intro__figure">
          <Link to={`/portfolio/${INTRO_IMAGE.slug}`} className="h-intro__frame" aria-label={`${INTRO_IMAGE.title}, ${INTRO_IMAGE.location}`}>
            {/* A black-and-white print, with the colour photograph developing over it. */}
            <img className="h-intro__img h-intro__img--mono" src={INTRO_IMAGE.images[0]} alt="" />
            <img className="h-intro__img h-intro__img--colour" src={INTRO_IMAGE.images[0]} alt="" fetchPriority="high" />
          </Link>
          <span className="h-dim h-dim--top" aria-hidden="true" />
          <span className="h-dim h-dim--side" aria-hidden="true" />
          <figcaption>
            {INTRO_IMAGE.title} · {INTRO_IMAGE.location}
          </figcaption>
        </figure>
      </div>

      <a
        href="#creativity"
        className="h-scroll"
        onClick={(event) => {
          event.preventDefault()
          scrollToId('creativity')
        }}
      >
        <span className="h-scroll__line" aria-hidden="true" />
        Scroll
      </a>
    </Sheet>
  )
}

// ---------------------------------------------------------------------------
// 02 Creativity
// ---------------------------------------------------------------------------

// The intro's photograph (Contemporary Residence) isn't repeated here.
const FEATURED = ['dera-mandi-farm-house', 'new-delhi-facades', 'varanasi-residences', 'coimbatore-residential-complex', 'mathura-residence']
  .map((slug) => projects.find((project) => project.slug === slug))
  .filter((project): project is (typeof projects)[number] => Boolean(project))

const CITY_COUNT = new Set(projects.map((project) => project.place)).size

function Creativity() {
  const [ref, inView] = useInView<HTMLDivElement>(0.25)
  const [selected, setSelected] = useState(0)
  const project = FEATURED[selected]
  const [cover, second] = project.images

  return (
    <Sheet id="creativity" index={1} className="h-creativity">
      <div className={`h-inner${inView ? ' is-in' : ''}`} ref={ref}>
        <Heading id="creativity" word="Creativity" message="Ideas, transformed into spaces." play={inView} />

        <div className="h-gallery">
          <figure className="h-stage" key={project.slug}>
            <div className="h-stage__media">
              <Link to={`/portfolio/${project.slug}`} className="h-stage__main" aria-label={`Open ${project.title}`}>
                <img src={cover} alt={`${project.title}, ${project.location}`} />
              </Link>
              {second && <img className="h-stage__second" src={second} alt="" loading="lazy" />}
              <span className="h-corner h-corner--tl" aria-hidden="true" />
              <span className="h-corner h-corner--br" aria-hidden="true" />
            </div>
            <figcaption className="h-stage__caption">
              <span className="h-stage__title">{project.title}</span>
              <span className="h-stage__tags">
                <span>{project.location}</span>
                <span>
                  {project.type} · {project.category}
                </span>
                {project.style && <span>{project.style}</span>}
                {project.status && <span>{project.status}</span>}
              </span>
            </figcaption>
          </figure>

          <div className="h-plist">
            <p className="h-plist__label">Selected projects</p>
            <ol>
              {FEATURED.map((item, index) => (
                <li key={item.slug}>
                  <button
                    type="button"
                    aria-pressed={index === selected}
                    onClick={() => setSelected(index)}
                    onMouseEnter={() => setSelected(index)}
                    onFocus={() => setSelected(index)}
                  >
                    <span className="h-plist__no">P-{String(projects.indexOf(item) + 1).padStart(2, '0')}</span>
                    <span className="h-plist__title">{item.title}</span>
                    <span className="h-plist__place">{item.location}</span>
                  </button>
                </li>
              ))}
            </ol>
            <Link to={`/portfolio/${project.slug}`} className="arrow-link">
              Open {project.title}
            </Link>
          </div>
        </div>

        <div className="h-explore">
          <p className="h-explore__count">
            <span>{projects.length}</span> projects across <span>{CITY_COUNT}</span> cities
          </p>
          <div className="h-explore__links">
            <Link to="/portfolio" className="arrow-link">
              Explore the portfolio by location, type and style
            </Link>
          </div>
        </div>
      </div>
    </Sheet>
  )
}

// ---------------------------------------------------------------------------
// 03 Clarity
// ---------------------------------------------------------------------------

/** Small line drawings for each register item. Stroke-only, drawn in when the sheet appears. */
function ItemDrawing({ item }: { item: string }) {
  const lines: Record<string, ReactNode> = {
    'Lump Sum': (
      <>
        <rect x="8" y="34" width="104" height="22" />
        <path d="M8 22v8M112 22v8M8 26h104" />
      </>
    ),
    'Payment Schedule': (
      <>
        <rect x="8" y="34" width="104" height="22" />
        <path d="M34 34v22M60 34v22M86 34v22M8 66v6M34 66v6M60 66v6M86 66v6M112 66v6" />
        <rect className="draw-fill" x="8" y="34" width="26" height="22" />
      </>
    ),
    Designs: (
      <>
        <rect x="14" y="10" width="92" height="60" />
        <path d="M58 10v34M14 44h58M72 44v26M86 44h20" />
        <path d="M58 56a12 12 0 0 1 12-12" />
      </>
    ),
    Visualisation: (
      <>
        <path d="M60 12 20 28v36l40 10 40-10V28z" />
        <path d="M60 12v62M20 28l40 12 40-12M60 40" />
        <path d="M34 50v14M46 54v14" />
      </>
    ),
    'Updated Drawings': (
      <>
        <rect x="14" y="10" width="92" height="60" />
        <path d="M58 10v34M14 44h58" />
        <path d="M74 22c4-6 12-6 14 0 6-2 10 4 6 8 4 4 0 10-6 8-2 6-10 6-14 0-6 2-10-4-6-8-4-4 0-10 6-8z" />
        <path d="M96 52l6 10H90z" />
      </>
    ),
    'Task List': (
      <>
        <path d="M14 14h10v10H14zM14 34h10v10H14zM14 54h10v10H14z" />
        <path d="M32 19h70M32 39h56M32 59h64" />
        <path d="M16 19l3 3 5-7M16 39l3 3 5-7" />
      </>
    ),
    Sequence: (
      <>
        <circle cx="18" cy="40" r="8" />
        <circle cx="60" cy="40" r="8" />
        <circle cx="102" cy="40" r="8" />
        <path d="M28 40h22M44 35l6 5-6 5M70 40h22M86 35l6 5-6 5" />
      </>
    ),
    Schedule: (
      <>
        <path d="M8 10v62M8 72h106" />
        <rect x="14" y="16" width="34" height="8" />
        <rect x="40" y="30" width="30" height="8" />
        <rect x="62" y="44" width="36" height="8" />
        <rect x="88" y="58" width="22" height="8" />
      </>
    ),
    Agreement: (
      <>
        <path d="M30 6h48l14 14v54H30z" />
        <path d="M78 6v14h14M40 26h40M40 36h40M40 46h28" />
        <path d="M40 62c6-8 10 4 14-2s8 2 12-2" />
      </>
    ),
    'Bill Certification': (
      <>
        <path d="M22 6h52v68H22z" />
        <path d="M32 20h32M32 30h32M32 40h20" />
        <circle cx="80" cy="54" r="18" />
        <path d="M71 54l6 6 12-13" />
      </>
    ),
  }
  return (
    <svg className="draw" viewBox="0 0 120 80" aria-hidden="true">
      {lines[item]}
    </svg>
  )
}

function Clarity() {
  const [ref, inView] = useInView<HTMLDivElement>(0.25)
  const [step, setStep] = useState(0)
  const tabs = useRef<(HTMLButtonElement | null)[]>([])
  const group = clarity[step]

  function onKey(event: KeyboardEvent<HTMLDivElement>) {
    const move = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key]
    if (move === undefined && event.key !== 'Home' && event.key !== 'End') return
    event.preventDefault()
    const next = event.key === 'Home' ? 0 : event.key === 'End' ? clarity.length - 1 : (step + (move ?? 0) + clarity.length) % clarity.length
    setStep(next)
    tabs.current[next]?.focus()
  }

  return (
    <Sheet id="clarity" index={2} dark className="h-clarity">
      <div className={`h-inner${inView ? ' is-in' : ''}`} ref={ref}>
        <Heading id="clarity" word="Clarity" message="Transparency at every step." play={inView} dark />

        <div className="h-steps" role="tablist" aria-label="How a project is managed" onKeyDown={onKey}>
          {clarity.map((item, index) => (
            <button
              key={item.code}
              ref={(element) => {
                tabs.current[index] = element
              }}
              type="button"
              role="tab"
              id={`clarity-tab-${item.code}`}
              aria-selected={index === step}
              aria-controls="clarity-panel"
              tabIndex={index === step ? 0 : -1}
              className={index < step ? 'is-past' : undefined}
              onClick={() => setStep(index)}
            >
              <span className="h-steps__no">0{index + 1}</span>
              <span className="h-steps__name">{item.name}</span>
            </button>
          ))}
          <span className="h-steps__progress" style={{ '--step': step, '--steps': clarity.length } as CSSProperties} aria-hidden="true" />
        </div>

        {/* The current stage as a documentation sheet laid on the desk. */}
        <div className="h-doc" id="clarity-panel" role="tabpanel" aria-labelledby={`clarity-tab-${group.code}`}>
          <span className="h-doc__under" aria-hidden="true" />
          <div className="h-doc__sheet" key={group.code}>
            <div className="h-doc__head">
              <span>Sheet C-0{step + 1}</span>
              <span className="h-doc__title">{group.name}</span>
              <span>
                {step + 1} / {clarity.length}
              </span>
            </div>
            <ol className="h-doc__items" style={{ '--n': group.items.length } as CSSProperties}>
              {group.items.map((item, index) => (
                <li key={item} style={{ '--k': index } as CSSProperties}>
                  <ItemDrawing item={item} />
                  <span className="h-doc__ref">
                    {group.code}.{index + 1}
                  </span>
                  <span className="h-doc__item">{item}</span>
                </li>
              ))}
            </ol>
            <div className="h-doc__foot">
              <button type="button" onClick={() => setStep((step - 1 + clarity.length) % clarity.length)} aria-label="Previous stage">
                ←
              </button>
              <Link to="/services#clarity" className="arrow-link">
                How we stay transparent
              </Link>
              <button type="button" onClick={() => setStep((step + 1) % clarity.length)} aria-label="Next stage">
                →
              </button>
            </div>
          </div>
        </div>
      </div>
    </Sheet>
  )
}

// ---------------------------------------------------------------------------
// 04 Commitment
// ---------------------------------------------------------------------------

const PHASE_DRAWINGS: Record<string, ReactNode> = {
  // Elevation of a building on its grid.
  Architecture: (
    <>
      <path d="M8 92h144" />
      <path d="M24 92V46h52v46M76 92V26h60v66" />
      <path d="M18 46h64M70 26h72" />
      <path d="M90 40h32v20H90zM90 68h32v24M36 58h28v18H36z" />
      <path d="M24 12v8M76 12v8M136 12v8M24 16h112" />
    </>
  ),
  // Section through a room: ceiling light, window, furniture.
  Interiors: (
    <>
      <path d="M12 16h136v76H12z" />
      <path d="M80 16v10M72 26h16l-4 8h-8z" />
      <path d="M116 30h20v34h-20z" />
      <path d="M28 92V70h40v22M28 70v-10h40v10M76 80h30v12M80 80v-6h22v6" />
      <path d="M12 92h136" />
    </>
  ),
  // Scaffold and crane on site.
  Construction: (
    <>
      <path d="M8 92h144" />
      <path d="M30 92V22h50v70M30 46h50M30 70h50M30 22l50 24M30 46l50 24M30 70l50 22" />
      <path d="M110 92V14M104 14h44M110 14l-18 0M148 14v24M144 38h8v8h-8zM110 30l12-16" />
    </>
  ),
}

function Commitment() {
  const [ref, inView] = useInView<HTMLDivElement>(0.25)
  const [focus, setFocus] = useState<number | null>(null)

  return (
    <Sheet id="commitment" index={3} className="h-commitment">
      <div className={`h-inner${inView ? ' is-in' : ''}`} ref={ref}>
        <Heading id="commitment" word="Commitment" message="From concept to completion." play={inView} />

        <div className="h-process">
          <div className="h-process__ends" aria-hidden="true">
            <span>Concept</span>
            <span>Completion</span>
          </div>
          <span className="h-process__line" aria-hidden="true" />
          <ol className="h-process__phases" onMouseLeave={() => setFocus(null)}>
            {commitmentOverview.map((phase, index) => (
              <li
                key={phase.name}
                className={focus !== null && focus !== index ? 'is-dim' : undefined}
                style={{ '--k': index } as CSSProperties}
                onMouseEnter={() => setFocus(index)}
              >
                <span className="h-process__node" aria-hidden="true" />
                <svg className="draw h-process__drawing" viewBox="0 0 160 100" aria-hidden="true">
                  {PHASE_DRAWINGS[phase.name]}
                </svg>
                <h3>
                  <span className="h-process__no">0{index + 1}</span> {phase.name}
                </h3>
                <ul>
                  {phase.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
        </div>

        <Link to="/services" className="arrow-link h-commitment__more">
          Every service in detail
        </Link>
      </div>
    </Sheet>
  )
}
