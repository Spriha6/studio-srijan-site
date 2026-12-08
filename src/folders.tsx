/**
 * Folders: the studio's content filed as open folder sheets, used on the About, Team and
 * Services pages, plus the floating section index (home page) and the portfolio filters.
 *
 * Each folder has a tab and a header that stays pinned while you read it; its subsections
 * are listed in the header and down the side of the sheet.
 */
import { useEffect, useState } from 'react'
import type { CSSProperties, MouseEvent, ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Photo } from './components'
import {
  clarity,
  commitment,
  designStyles,
  members,
  locations,
  mission,
  principal,
  projectTypes,
  projects,
  studio,
  values,
  vision,
} from './content'
import { matches, slug } from './folder-data'
import type { Filters, Sub } from './folder-data'
import './folders.css'

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

function scrollToId(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'start' })
}

/** A page made of open folders (About, Team, Services). */
export function FolderPage({ children }: { children: ReactNode }) {
  return (
    <div className="stack-wrap stack-wrap--page">
      <div className="stack">{children}</div>
    </div>
  )
}

/**
 * One open folder: a tab, a header that stays pinned while you read it, and a sheet with
 * its subsections listed down the side.
 */
export function OpenFolder({
  id,
  no,
  index,
  total,
  title,
  kicker,
  subs = [],
  children,
}: {
  id: string
  no: string
  index: number
  total: number
  title: string
  kicker?: string
  subs?: Sub[]
  children: ReactNode
}) {
  const go = (event: MouseEvent, target: string) => {
    event.preventDefault()
    scrollToId(target)
  }
  return (
    <section id={id} className="folder is-open is-settled" style={{ '--i': index } as CSSProperties} aria-labelledby={`${id}-title`}>
      <div className="folder__head">
        <h2 className="folder__heading folder__label" id={`${id}-title`}>
          <span className="folder__tab" aria-hidden="true">
            {no}
          </span>
          <span className="folder__no" aria-hidden="true">
            {no}
          </span>
          <span className="folder__title">
            {kicker && <span className="folder__kicker">{kicker} · </span>}
            {title}
          </span>
        </h2>
        {subs.length > 0 && (
          <ul className="folder__subs" aria-label={`In ${title}`}>
            {subs.map((sub) => (
              <li key={sub.id}>
                <a href={`#${sub.id}`} onClick={(event) => go(event, sub.id)}>
                  {sub.label}
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="folder__body">
        <div className="folder__clip">
          <div className={`folder__sheet${subs.length === 0 ? ' folder__sheet--full' : ''}`}>
            <span className="folder__ruler" aria-hidden="true" />
            <p className="folder__ref" aria-hidden="true">
              Sheet {no} / {String(total).padStart(2, '0')}
            </p>
            {subs.length > 0 && (
              <nav className="folder__side" aria-label={`${title} sections`}>
                <ol>
                  {subs.map((sub, subIndex) => (
                    <li key={sub.id}>
                      <a href={`#${sub.id}`} onClick={(event) => go(event, sub.id)}>
                        <span className="folder__side-no">
                          {no}.{subIndex + 1}
                        </span>
                        {sub.label}
                      </a>
                    </li>
                  ))}
                </ol>
              </nav>
            )}
            <div className="folder__content">{children}</div>
          </div>
        </div>
      </div>
    </section>
  )
}


/** A labelled subsection inside a folder. */
function Part({ id, title, children, className = '' }: { id: string; title: string; children: ReactNode; className?: string }) {
  return (
    <div id={id} className={`part ${className}`}>
      <h3 className="part__title">{title}</h3>
      {children}
    </div>
  )
}

// ---------------------------------------------------------------------------
// Floating index
// ---------------------------------------------------------------------------

export interface IndexItem {
  id: string
  no: string
  title: string
}

/**
 * Minimal floating section index: numbers down the right edge (names on hover), or a bar
 * at the bottom on small screens. Highlights the section in view and jumps to any section.
 */
export function SectionIndex({
  items,
  container,
  label,
  onGo,
  isOpen,
  dark = [],
}: {
  items: IndexItem[]
  /** Selector for the element whose sections are indexed; the index shows while it is on screen. */
  container: string
  label: string
  onGo: (id: string) => void
  /** For folders: marks which ones are open. */
  isOpen?: (id: string) => boolean
  /** Sections with a dark background; the index inverts over them. */
  dark?: string[]
}) {
  const [active, setActive] = useState<string | null>(null)
  const [visible, setVisible] = useState(false)
  const [expanded, setExpanded] = useState(false)

  useEffect(() => {
    // The current section is the last one whose top has passed a line near the top of the
    // screen (a third of the way down, on short screens).
    let frame = 0
    const update = () => {
      frame = 0
      const line = Math.min(window.innerHeight * 0.33, 200)
      let current: string | null = null
      for (const item of items) {
        const section = document.getElementById(item.id)
        if (section && section.getBoundingClientRect().top <= line) current = item.id
      }
      // At the very bottom the last section can't scroll up to the line; it's the current one.
      const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4
      if (atBottom && document.getElementById(items[items.length - 1].id)) current = items[items.length - 1].id
      setActive(current)
      const box = document.querySelector(container)?.getBoundingClientRect()
      setVisible(!!box && box.top < window.innerHeight * 0.6 && box.bottom > window.innerHeight * 0.4)
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    // Opening or closing a folder moves everything below it.
    const resize = new ResizeObserver(schedule)
    const box = document.querySelector(container)
    if (box) resize.observe(box)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      resize.disconnect()
    }
  }, [items, container])

  useEffect(() => {
    if (!expanded) return
    const close = (event: KeyboardEvent) => event.key === 'Escape' && setExpanded(false)
    window.addEventListener('keydown', close)
    return () => window.removeEventListener('keydown', close)
  }, [expanded])

  const current = items.find((item) => item.id === active)
  const listId = `${container.replace(/\W/g, '')}-index`

  return (
    <nav
      className={`findex${visible ? ' is-visible' : ''}${expanded ? ' is-expanded' : ''}${active && dark.includes(active) ? ' is-dark' : ''}`}
      aria-label={label}
    >
      <button type="button" className="findex__current" aria-expanded={expanded} aria-controls={listId} onClick={() => setExpanded((value) => !value)}>
        <span className="findex__current-no">{current ? current.no : '—'}</span>
        <span>{current ? current.title : 'Index'}</span>
        <span className="findex__current-of">/ {String(items.length).padStart(2, '0')}</span>
      </button>
      <ol id={listId} className="findex__list">
        {items.map((item) => (
          <li key={item.id}>
            <a
              href={`#${item.id}`}
              className={item.id === active ? 'is-active' : undefined}
              aria-current={item.id === active ? 'location' : undefined}
              onClick={(event) => {
                event.preventDefault()
                setExpanded(false)
                onGo(item.id)
              }}
            >
              <span className="findex__no">{item.no}</span>
              <span className="findex__name">{item.title}</span>
              {isOpen ? (
                <span className={`findex__state${isOpen(item.id) ? ' is-open' : ''}`} aria-label={isOpen(item.id) ? '(open)' : undefined} />
              ) : (
                <span className="findex__state findex__state--tick" />
              )}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  )
}

// ---------------------------------------------------------------------------
// 01 The Studio
// ---------------------------------------------------------------------------

export function StudioFolder() {
  return (
    <>
      <Part id="mission" title="Mission">
        <p className="f-quote">{mission}</p>
      </Part>
      <Part id="vision" title="Vision">
        <p className="f-statement">{vision.headline}</p>
        <p className="f-text">{vision.text}</p>
      </Part>
      <Part id="values" title="Values">
        <ol className="f-values">
          {values.map((value, index) => (
            <li key={value.name}>
              <span className="f-values__no">{String(index + 1).padStart(2, '0')}</span>
              <h4>{value.name}</h4>
              <p className="f-values__source">{value.source}</p>
              <p>{value.text}</p>
            </li>
          ))}
        </ol>
      </Part>
    </>
  )
}

// ---------------------------------------------------------------------------
// 02 Principal Architect
// ---------------------------------------------------------------------------

export function PrincipalFolder() {
  const [education, ...experience] = principal.background
  return (
    <div className="f-principal">
      <figure className="f-principal__portrait">
        <Photo src={principal.portrait} alt={principal.name} />
        <figcaption>
          <span className="f-principal__name">{principal.name}</span>
          <span className="muted">Founder &amp; {principal.role}</span>
        </figcaption>
      </figure>
      <div>
        <Part id="education" title="Education">
          <p className="f-text">{education}</p>
        </Part>
        <Part id="experience" title="Experience">
          <ul className="f-list">
            {experience.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </Part>
        <Part id="awards" title="Awards">
          <ul className="f-register">
            {principal.awards.map((award) => (
              <li key={award.name}>
                <span className="f-register__ref">{award.year}</span>
                <span>
                  {award.name} — {award.detail}
                </span>
              </li>
            ))}
          </ul>
          <Link to="/principal-architect#awards" className="arrow-link">
            Awards &amp; recognition
          </Link>
        </Part>
        <Part id="book" title="Authored Book">
          <div className="f-book">
            <Photo className="f-book__cover" src={principal.book.cover} alt={`Cover of ${principal.book.title}`} />
            <div>
              <p className="f-statement">{principal.book.title}</p>
              <p className="muted">{principal.book.subtitle}</p>
              <p className="f-text">{principal.book.description}</p>
              <Link to="/principal-architect#book" className="arrow-link">
                About the book
              </Link>
            </div>
          </div>
        </Part>
        <Part id="media-coverage" title="Media Coverage">
          <ul className="f-register">
            {principal.press.map((item) => (
              <li key={item.title}>
                <span className="f-register__ref">{item.date ? item.date.split(' ').pop() : '—'}</span>
                <span>
                  {item.outlet} — {item.title}
                </span>
              </li>
            ))}
          </ul>
          <Link to="/principal-architect#press" className="arrow-link">
            In the news
          </Link>
        </Part>
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------
// 03 Team
// ---------------------------------------------------------------------------

export function TeamFolder() {
  const [years, size, perYear] = studio.stats
  return (
    <>
      <Part id="team-experience" title="Experience">
        <div className="f-figure">
          <span className="f-figure__value">{years.value}</span>
          <span className="f-figure__label">{years.label}</span>
        </div>
        <p className="f-text">{studio.intro}</p>
      </Part>
      <Part id="team-size" title="Size">
        <div className="f-figures">
          {[size, perYear].map((stat) => (
            <div key={stat.label} className="f-figure">
              <span className="f-figure__value">{stat.value}</span>
              <span className="f-figure__label">{stat.label}</span>
            </div>
          ))}
        </div>
        <Photo className="f-team-photo" src={studio.team.photo} alt="The Studio Srijan team outside the studio" />
        <p className="f-text">{studio.team.text}</p>
      </Part>
      <Part id="team-growth" title="Growth">
        {/* Drawn as a dimension line: one tick per milestone. */}
        <ol className="f-growth">
          {studio.growth.map((step) => (
            <li key={step.year}>
              <span className="f-growth__year">{step.year}</span>
              <p>{step.text}</p>
            </li>
          ))}
        </ol>
      </Part>
      <Part id="all-members" title="All Members">
        {members.length > 0 ? (
          <ul className="f-members">
            {members.map((member) => (
              <li key={member.name}>
                <Photo src={member.photo} alt={member.name} label="Portrait" />
                <span className="f-members__name">{member.name}</span>
                <span className="muted">{member.role}</span>
              </li>
            ))}
          </ul>
        ) : (
          <Reserved>Profiles of all team members will be added by the studio.</Reserved>
        )}
      </Part>
    </>
  )
}

/** A clearly marked empty slot for content the studio hasn't supplied yet. */
export function Reserved({ children }: { children: ReactNode }) {
  return (
    <div className="reserved">
      <span className="reserved__tag">Reserved</span>
      <p>{children}</p>
    </div>
  )
}

// ---------------------------------------------------------------------------
// 04 Projects
// ---------------------------------------------------------------------------

/** Location, project type and design style filters, each choice showing how many projects it would leave. */
export function ProjectFilters({ filters, onChange }: { filters: Filters; onChange: (next: Filters) => void }) {
  const count = (key: keyof Filters, value: string) => projects.filter((project) => matches(project, { ...filters, [key]: value })).length

  const chip = (key: keyof Filters, value: string, label: string) => {
    const n = count(key, value)
    return (
      <button
        key={value}
        type="button"
        className={`f-chip${n === 0 ? ' is-empty' : ''}`}
        aria-pressed={filters[key] === value}
        onClick={() => onChange({ ...filters, [key]: filters[key] === value ? null : value })}
      >
        {label}
        <span className="f-chip__count">{n}</span>
      </button>
    )
  }

  return (
    <div className="pf" role="group" aria-label="Filter projects">
      <div className="pf__group">
        <p className="pf__label">Location</p>
        <div className="f-chips">
          {locations.map((location) =>
            'areas' in location ? (
              <div key={location.id} className="f-chips__group">
                {chip('location', location.id, location.label)}
                <div className="f-chips__areas">{location.areas.map((area) => chip('location', area.id, area.label))}</div>
              </div>
            ) : (
              chip('location', location.id, location.label)
            ),
          )}
        </div>
      </div>
      <div className="pf__group">
        <p className="pf__label">Project type</p>
        <div className="f-chips">{projectTypes.map((type) => chip('type', slug(type), type))}</div>
      </div>
      <div className="pf__group">
        <p className="pf__label">Design style</p>
        <div className="f-chips">{designStyles.map((style) => chip('style', slug(style), style))}</div>
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Creativity (Services page)
// ---------------------------------------------------------------------------

/** Selected work shown in the Creativity folder; the full set is on the Portfolio page. */
const CREATIVITY_WORK = ['dera-mandi-farm-house', 'noida-contemporary-residence', 'varanasi-residences', 'new-delhi-facades']
  .map((projectSlug) => projects.find((project) => project.slug === projectSlug))
  .filter((project): project is (typeof projects)[number] => Boolean(project))

export function CreativityFolder() {
  const creativity = values.find((value) => value.name === 'Creativity')
  return (
    <>
      {creativity && (
        <Part id="creativity-approach" title="Approach">
          <p className="f-lead">{creativity.text}</p>
          <p className="f-values__source">{creativity.source}</p>
        </Part>
      )}
      <Part id="creativity-technology" title="Technology">
        <p className="f-text">{studio.technology}</p>
      </Part>
      <Part id="creativity-work" title="Selected Work">
        <ul className="f-work">
          {CREATIVITY_WORK.map((project) => (
            <li key={project.slug}>
              <Link to={`/portfolio/${project.slug}`}>
                <Photo src={project.images[0]} alt={`${project.title}, ${project.location}`} />
                <span className="f-work__title">{project.title}</span>
                <span className="f-work__place">{project.location}</span>
              </Link>
            </li>
          ))}
        </ul>
        <Link to="/portfolio" className="arrow-link">
          Explore the portfolio
        </Link>
      </Part>
    </>
  )
}

// ---------------------------------------------------------------------------
// 05 Clarity
// ---------------------------------------------------------------------------

export function ClarityFolder() {
  const clarityValue = values.find((value) => value.name === 'Clarity')
  return (
    <>
      {clarityValue && <p className="f-lead">{clarityValue.text}</p>}
      <div className="f-registers">
        {clarity.map((group) => (
          <Part key={group.code} id={`clarity-${group.code.toLowerCase()}`} title={group.name} className="f-registers__item">
            <ol>
              {group.items.map((item, index) => (
                <li key={item}>
                  <span className="f-register__ref">
                    {group.code}.{index + 1}
                  </span>
                  <span>{item}</span>
                  <svg className="f-tick" viewBox="0 0 16 16" aria-hidden="true">
                    <path d="M2 8.5 6 12.5 14 3.5" pathLength="1" />
                  </svg>
                </li>
              ))}
            </ol>
          </Part>
        ))}
      </div>
    </>
  )
}

// ---------------------------------------------------------------------------
// 06 Commitment
// ---------------------------------------------------------------------------

export function ServicesFolder() {
  const tiers = commitment.construction
  const [tier, setTier] = useState(tiers.length - 1)
  return (
    <>
      <div className="f-services">
        <Part id="architecture" title="Architecture">
          <DrawingList code="A" items={commitment.architecture} />
        </Part>
        <Part id="interiors" title="Interiors">
          <DrawingList code="I" items={commitment.interiors} />
        </Part>
      </div>
      <Part id="construction" title="Construction">
        <p className="f-text">Each level of service includes the one inside it. Choose a level to see what it covers.</p>
        <div className="f-tiers" role="group" aria-label="Construction service level">
          {tiers.map((item, index) => (
            <button key={item.name} type="button" aria-pressed={tier === index} onClick={() => setTier(index)}>
              {item.name}
            </button>
          ))}
        </div>
        <TierPlan index={tiers.length - 1} selected={tier} />
      </Part>
    </>
  )
}

function DrawingList({ code, items }: { code: string; items: string[] }) {
  return (
    <ol className="f-drawings">
      {items.map((item, index) => (
        <li key={item}>
          <span className="f-register__ref">
            {code}-{String(index + 1).padStart(2, '0')}
          </span>
          <span>{item}</span>
        </li>
      ))}
    </ol>
  )
}

/** Construction tiers drawn as nested rooms: each one encloses the tier it includes. */
function TierPlan({ index, selected }: { index: number; selected: number }) {
  const tier = commitment.construction[index]
  const inScope = index <= selected
  return (
    <div className={`f-room${inScope ? ' is-in' : ''}${index === selected ? ' is-selected' : ''}`}>
      <p className="f-room__name">{tier.name}</p>
      <div className="f-room__adds">
        {tier.adds.map((group, groupIndex) => (
          <div key={groupIndex}>
            {group.name && <p className="f-room__group">{group.name}</p>}
            <ul>
              {group.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      {index > 0 && <TierPlan index={index - 1} selected={selected} />}
    </div>
  )
}
