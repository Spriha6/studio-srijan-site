/**
 * Data for the folders and portfolio filters: each folder's subsections, and the logic for
 * filtering projects by location, type and style. Kept apart from the components.
 */
import { clarity, designStyles, locations, projectTypes } from './content'
import type { Project } from './content'

export interface Sub {
  id: string
  label: string
}

/** Subsections of each folder, for the folder header and side list. */
export const SUBS = {
  studio: [
    { id: 'mission', label: 'Mission' },
    { id: 'vision', label: 'Vision' },
    { id: 'values', label: 'Values' },
  ],
  principal: [
    { id: 'education', label: 'Education' },
    { id: 'experience', label: 'Experience' },
    { id: 'awards', label: 'Awards' },
    { id: 'book', label: 'Authored Book' },
    { id: 'media-coverage', label: 'Media Coverage' },
  ],
  team: [
    { id: 'team-experience', label: 'Experience' },
    { id: 'team-size', label: 'Size' },
    { id: 'team-growth', label: 'Growth' },
    { id: 'all-members', label: 'All Members' },
  ],
  creativity: [
    { id: 'creativity-approach', label: 'Approach' },
    { id: 'creativity-technology', label: 'Technology' },
    { id: 'creativity-work', label: 'Selected Work' },
  ],
  services: [
    { id: 'architecture', label: 'Architecture' },
    { id: 'interiors', label: 'Interiors' },
    { id: 'construction', label: 'Construction' },
  ],
  clarity: clarity.map((group) => ({ id: `clarity-${group.code.toLowerCase()}`, label: group.name })),
} satisfies Record<string, Sub[]>

export const slug = (text: string) => text.toLowerCase().replace(/\s+/g, '-')
const NCR = locations.find((location) => 'areas' in location)
const NCR_IDS: string[] = NCR && 'areas' in NCR ? NCR.areas.map((area) => area.id) : []
/** Every location and NCR area as one flat list, for labels. */
type Place = { id: string; label: string }
const PLACES: Place[] = locations.flatMap((location): Place[] =>
  'areas' in location ? [location, ...location.areas] : [location],
)

export interface Filters {
  location: string | null
  type: string | null
  style: string | null
}

export const matches = (project: Project, filters: Filters) =>
  (!filters.location || project.place === filters.location || (filters.location === 'ncr' && NCR_IDS.includes(project.place))) &&
  (!filters.type || slug(project.type) === filters.type) &&
  (!filters.style || (project.style && slug(project.style) === filters.style))

export const NO_FILTERS: Filters = { location: null, type: null, style: null }

/** Filters from the URL (?location=noida&type=residential&style=classical), so a filtered view can be shared. */
export const filtersFromParams = (params: URLSearchParams): Filters => ({
  location: PLACES.some((place) => place.id === params.get('location')) ? params.get('location') : null,
  type: projectTypes.some((type) => slug(type) === params.get('type')) ? params.get('type') : null,
  style: designStyles.some((style) => slug(style) === params.get('style')) ? params.get('style') : null,
})

/** Human-readable summary of the active filters, e.g. "Noida · Residential". */
export const filtersLabel = (filters: Filters) =>
  [
    filters.location && PLACES.find((place) => place.id === filters.location)?.label,
    filters.type && projectTypes.find((type) => slug(type) === filters.type),
    filters.style && designStyles.find((style) => slug(style) === filters.style),
  ]
    .filter(Boolean)
    .join(' · ')
