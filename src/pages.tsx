import { Link, useParams, useSearchParams } from 'react-router-dom'
import { Photo, ProjectCard, Slideshow } from './components'
import { usePageMeta } from './seo'
import { ClarityFolder, CreativityFolder, FolderPage, OpenFolder, PrincipalFolder, ProjectFilters, Reserved, ServicesFolder, StudioFolder, TeamFolder } from './folders'
import { NO_FILTERS, SUBS, filtersFromParams, filtersLabel, matches } from './folder-data'
import type { Filters } from './folder-data'
import { HomeSections } from './home'
import { contact, principal, projects, studio, telHref } from './content'
import type { MediaLink } from './content'

export { Contact } from './contact'

export function Home() {
  usePageMeta({
    description:
      'Studio Srijan is a New Delhi practice of architects, designers and engineers. Since 1996: architecture, interior design and project management for homes, farmhouses and developments across India.',
    path: '/',
  })
  return <HomeSections />
}

function Stats({ column = false }: { column?: boolean }) {
  return (
    <dl className={`stats${column ? ' stats--column' : ''}`}>
      {studio.stats.map((stat) => (
        <div key={stat.label}>
          <dt>{stat.label}</dt>
          <dd>{stat.value}</dd>
        </div>
      ))}
    </dl>
  )
}

/** Filters live in the URL (?location=noida&type=residential) so a filtered view can be linked to and shared. */
function filtersToParams(filters: Filters) {
  const params: Record<string, string> = {}
  for (const [key, value] of Object.entries(filters)) if (value) params[key] = value
  return params
}

export function Portfolio() {
  const [params, setParams] = useSearchParams()
  const filters = filtersFromParams(params)
  const shown = projects.filter((project) => matches(project, filters))
  const label = filtersLabel(filters)
  const filtered = label !== ''

  usePageMeta({
    title: 'Portfolio',
    description:
      'Residences, farmhouses and residential developments by Studio Srijan across New Delhi, Gurugram, Noida, Varanasi, Mathura and Coimbatore. Filter by location, project type and design style.',
    path: '/portfolio',
  })

  return (
    <section className="wrap page">
      <header className="page__head">
        <p className="label">Portfolio</p>
        <h1 className="display display--sm">Homes shaped by the cities they belong to.</h1>
      </header>

      <ProjectFilters filters={filters} onChange={(next) => setParams(filtersToParams(next), { replace: true })} />

      <div className="pf__result">
        <p aria-live="polite">
          {shown.length} of {projects.length} projects{filtered && <span className="muted"> — {label}</span>}
        </p>
        {filtered && (
          <button type="button" className="pf__clear" onClick={() => setParams(filtersToParams(NO_FILTERS), { replace: true })}>
            Clear filters
          </button>
        )}
      </div>

      {shown.length > 0 ? (
        <div className="project-grid project-grid--three">
          {shown.map((project) => (
            <ProjectCard key={project.slug} project={project} index={projects.indexOf(project)} />
          ))}
        </div>
      ) : (
        <Reserved>
          No projects are published under {label} yet. <Link to="/contact">Ask the studio</Link> about its work here.
        </Reserved>
      )}
    </section>
  )
}

export function ServicesPage() {
  usePageMeta({
    title: 'Services',
    description:
      'How Studio Srijan designs, works and delivers: architecture, interiors and construction services, from layout design to project management, with transparent fees, drawings, tasks and vendor management.',
    path: '/services',
  })
  return (
    <>
      <header className="wrap page page__head folder-page__head">
        <p className="label">Services</p>
        <h1 className="display display--sm page__title--wide">Creativity, clarity and commitment, from concept to completion.</h1>
      </header>
      <FolderPage>
        <OpenFolder id="creativity" no="01" index={0} total={3} kicker="Creativity" title="How we design" subs={SUBS.creativity}>
          <CreativityFolder />
        </OpenFolder>
        <OpenFolder id="clarity" no="02" index={1} total={3} kicker="Clarity" title="How we work" subs={SUBS.clarity}>
          <ClarityFolder />
        </OpenFolder>
        <OpenFolder id="services" no="03" index={2} total={3} kicker="Commitment" title="What we offer" subs={SUBS.services}>
          <ServicesFolder />
        </OpenFolder>
      </FolderPage>
    </>
  )
}

export function ProjectDetail() {
  const { slug } = useParams()
  const index = projects.findIndex((project) => project.slug === slug)
  const project = projects[index] as (typeof projects)[number] | undefined
  usePageMeta({
    title: project ? `${project.title}, ${project.location}` : 'Project not found',
    description: project?.summary ?? 'This project could not be found.',
    path: project ? `/portfolio/${project.slug}` : '/portfolio',
    image: project?.images[0],
  })
  if (!project) return <NotFound />
  const previous = projects[(index - 1 + projects.length) % projects.length]
  const next = projects[(index + 1) % projects.length]

  return (
    <>
      <article className="page">
        <div className="wrap">
          <Link to="/portfolio" className="back-link">
            Portfolio
          </Link>
          <header className="detail__head">
            <h1 className="display display--sm">{project.title}</h1>
            <dl className="detail__facts">
              <div>
                <dt>Type</dt>
                <dd>{project.category}</dd>
              </div>
              <div>
                <dt>Location</dt>
                <dd>{project.location}</dd>
              </div>
              <div>
                <dt>Scope</dt>
                <dd>{project.discipline}</dd>
              </div>
              <div>
                <dt>Status</dt>
                <dd>{project.status ?? (project.year ? `Completed ${project.year}` : 'Completed')}</dd>
              </div>
            </dl>
          </header>
        </div>

        <Slideshow key={project.slug} images={project.images} alt={`${project.title}, ${project.location}`} />

        <div className="wrap">
          <p className="lead detail__summary">{project.summary}</p>

          <nav className="project-nav" aria-label="More projects">
            <Link to={`/portfolio/${previous.slug}`} className="project-nav__link">
              <span className="label">← Previous</span>
              <span className="heading">{previous.title}</span>
            </Link>
            <Link to={`/portfolio/${next.slug}`} className="project-nav__link project-nav__link--next">
              <span className="label">Next →</span>
              <span className="heading">{next.title}</span>
            </Link>
          </nav>
        </div>
      </article>
    </>
  )
}

export function About() {
  usePageMeta({
    title: 'About',
    description: `${studio.about.slice(0, 150)}…`,
    path: '/about',
  })
  return (
    <>
      <section className="wrap page">
        <header className="page__head">
          <p className="label">About us</p>
          <h1 className="display display--sm">{studio.tagline}</h1>
        </header>
        <div className="studio__intro">
          <div>
            <p className="lead">{studio.about}</p>
            <p className="about__intro">{studio.intro}</p>
          </div>
          <Stats column />
        </div>
      </section>

      <FolderPage>
        <OpenFolder id="studio" no="01" index={0} total={2} title="The Studio" subs={SUBS.studio}>
          <StudioFolder />
        </OpenFolder>
        <OpenFolder id="principal" no="02" index={1} total={2} title="Principal Architect">
          <PrincipalFeature />
        </OpenFolder>
      </FolderPage>

    </>
  )
}

export function Team() {
  usePageMeta({
    title: 'Team',
    description: 'Meet the architects, designers and project managers of Studio Srijan, led by Principal Architect Gavish Sahni.',
    path: '/team',
  })
  return (
    <>
      <section className="wrap page">
        <header className="page__head">
          <p className="label">Team</p>
          <h1 className="display display--sm">From a team of two to a studio of fifty.</h1>
        </header>
      </section>

      <FolderPage>
        <OpenFolder id="principal" no="01" index={0} total={2} title="Principal Architect" subs={SUBS.principal}>
          <PrincipalFolder />
        </OpenFolder>
        <OpenFolder id="team" no="02" index={1} total={2} title="Team" subs={SUBS.team}>
          <TeamFolder />
        </OpenFolder>
      </FolderPage>

    </>
  )
}

/** Principal Architect feature with a recognition strip; used on About. */
function PrincipalFeature() {
  const [award, jury] = principal.awards
  const highlights = [
    { label: award.name, detail: `${award.detail}, ${award.year}`, href: '#awards' },
    { label: 'Author', detail: `${principal.book.title} (with ${principal.book.coAuthor})`, href: '#book' },
    { label: `${jury.name} jury`, detail: 'Jury panel for the last five years', href: '#awards' },
    { label: 'In the news', detail: 'Times of India, Forbes India', href: '#press' },
  ]

  return (
    <div className="feature">
      <Link to="/principal-architect" className="feature__portrait" tabIndex={-1} aria-hidden="true">
        <Photo src={principal.portrait} alt="" />
      </Link>
      <div className="feature__body">
        <p className="label">Founder &amp; {principal.role}</p>
        <h2 className="display display--sm">{principal.name}</h2>
        <ul className="recognition" aria-label="Recognition">
          {highlights.map((item) => (
            <li key={item.label}>
              <Link to={`/principal-architect${item.href}`}>
                <span className="recognition__label">{item.label}</span>
                <span className="recognition__detail">{item.detail}</span>
              </Link>
            </li>
          ))}
        </ul>
        <Link to="/principal-architect" className="arrow-link">
          Meet {principal.name}
        </Link>
      </div>
    </div>
  )
}

export function PrincipalArchitect() {
  const { book } = principal
  usePageMeta({
    title: `${principal.name}, ${principal.role}`,
    description: `${principal.bio} Awards, press and the book ${book.title}.`,
    path: '/principal-architect',
    image: principal.portrait,
  })
  const sections = [
    principal.videos.length > 0 && ['videos', 'Videos'],
    ['awards', 'Awards'],
    ['book', 'Book'],
    principal.podcasts.length > 0 && ['podcasts', 'Podcasts'],
    ['press', 'In the news'],
  ].filter(Boolean) as [string, string][]

  return (
    <>
      <section className="wrap page">
        <header className="principal">
          <Photo className="principal__portrait" src={principal.portrait} alt={principal.name} />
          <div>
            <p className="label">Founder &amp; {principal.role}</p>
            <h1 className="display display--sm">{principal.name}</h1>
            <p className="lead principal__bio">{principal.bio}</p>
            <ul className="principal__background">
              {principal.background.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
            <nav className="principal__jump" aria-label="On this page">
              {sections.map(([id, label]) => (
                <a key={id} href={`#${id}`}>
                  {label}
                </a>
              ))}
            </nav>
          </div>
        </header>
      </section>

      {principal.videos.length > 0 && (
        <section id="videos" className="wrap section">
          <h2 className="heading">Featured videos</h2>
          <div className="videos">
            {principal.videos.map((video) => (
              <figure key={video.youtubeId}>
                <iframe
                  className="video"
                  src={`https://www.youtube-nocookie.com/embed/${video.youtubeId}`}
                  title={video.title}
                  loading="lazy"
                  allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                  allowFullScreen
                />
                <figcaption>
                  <h3>{video.title}</h3>
                  {video.source && <p>{video.source}</p>}
                </figcaption>
              </figure>
            ))}
          </div>
        </section>
      )}

      <section id="awards" className="wrap section">
        <h2 className="heading">Awards &amp; recognition</h2>
        <div className="awards-grid">
          {principal.awards.map((award) => (
            <figure key={award.name}>
              {award.image && <Photo className="awards-grid__image" src={award.image} alt={`${award.name}: ${award.detail}`} />}
              <figcaption>
                <span className="awards__year">{award.year}</span>
                <h3>{award.name}</h3>
                <p>{award.detail}</p>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section id="book" className="wrap section">
        <h2 className="heading">The book</h2>
        <div className="book">
          <Photo className="book__cover" src={book.cover} alt={`Cover of ${book.title}: ${book.subtitle}`} />
          <div>
            <h3 className="display display--sm">{book.title}</h3>
            <p className="book__subtitle">{book.subtitle}</p>
            <p className="lead book__text">{book.description}</p>
            {book.url && (
              <a href={book.url} target="_blank" rel="noreferrer" className="button">
                Get the book
              </a>
            )}
          </div>
        </div>
      </section>

      {principal.podcasts.length > 0 && (
        <section id="podcasts" className="wrap section">
          <h2 className="heading">Podcasts</h2>
          <MediaList items={principal.podcasts} action="Listen" />
        </section>
      )}

      <section id="press" className="wrap section">
        <h2 className="heading">In the news</h2>
        <div className="press-grid">
          {principal.press
            .filter((item) => item.image)
            .map((item) => (
              <figure key={item.title}>
                <Photo className="press-grid__image" src={item.image} alt={`${item.outlet}: ${item.title}`} />
                <figcaption>
                  <span className="media-list__outlet">{item.outlet}</span>
                  <h3>{item.title}</h3>
                  {item.date && <p>{item.date}</p>}
                </figcaption>
              </figure>
            ))}
        </div>
        <MediaList items={principal.press.filter((item) => !item.image)} action="Read" />
      </section>

    </>
  )
}

function MediaList({ items, action }: { items: MediaLink[]; action: string }) {
  if (items.length === 0) return null
  return (
    <ul className="media-list">
      {items.map((item, index) => {
        const body = (
          <>
            <span className="media-list__outlet">{item.outlet}</span>
            <span className="media-list__title">{item.title}</span>
            <span className="media-list__date">{item.date}</span>
            {item.url && <span className="media-list__action">{action} ↗</span>}
          </>
        )
        return (
          <li key={index}>
            {item.url ? (
              <a href={item.url} target="_blank" rel="noreferrer" className="media-list__row">
                {body}
              </a>
            ) : (
              <div className="media-list__row">{body}</div>
            )}
          </li>
        )
      })}
    </ul>
  )
}

export function Location() {
  usePageMeta({
    title: 'Location',
    description: `Visit Studio Srijan at ${contact.address.join(', ')}. ${contact.hours}.`,
    path: '/location',
  })
  return (
    <>
      <section className="wrap page">
        <header className="page__head">
          <p className="label">Location</p>
          <h1 className="display display--sm">Visit the studio in Kirti Nagar, New Delhi.</h1>
        </header>

        <div className="location">
          <div className="location__map">
            <iframe
              src={contact.mapEmbedUrl}
              title="Map showing Studio Srijan in Kirti Nagar, New Delhi"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>

          <div className="contact__details">
            <div>
              <p className="label">Address</p>
              <address>
                {contact.address.map((line) => (
                  <span key={line}>{line}</span>
                ))}
              </address>
              <div className="location__links">
                <a href={contact.directionsUrl} target="_blank" rel="noreferrer" className="arrow-link">
                  Get directions
                </a>
                <a href={contact.mapUrl} target="_blank" rel="noreferrer" className="arrow-link">
                  Open in Maps
                </a>
              </div>
            </div>
            <div>
              <p className="label">Office hours</p>
              <p>{contact.hours}</p>
              <p className="muted">Closed on Sundays</p>
            </div>
            <div>
              <p className="label">Before you visit</p>
              <p>Call ahead so the right person is in the studio to meet you.</p>
              {contact.phones.map((phone) => (
                <a key={phone} href={telHref(phone)}>
                  {phone}
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>

    </>
  )
}

export function NotFound() {
  usePageMeta({ title: 'Page not found', description: 'This page doesn’t exist.', path: '/' })
  return (
    <section className="wrap page">
      <p className="label">404</p>
      <h1 className="display display--sm">This page doesn’t exist.</h1>
      <Link to="/" className="arrow-link">
        Back to home
      </Link>
    </section>
  )
}
