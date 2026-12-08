# Studio Srijan website

**See the redesign: https://spriha6.github.io/studio-srijan-site/**

A redesign of the current [studiosrijan.com](https://www.studiosrijan.com/) (still the old site, hosted separately on Hostinger), built with React, TypeScript and Vite.

## Run it

```sh
npm install
npm run dev
```

## Updating content

Everything the studio says lives in **`src/content.ts`**; no layout code needs to change. Text and images come from the Studio Srijan company profile, and contact details from the current studiosrijan.com.

- **Projects:** each project has a title, a `type` (Residential, Commercial…), a `place` (city, for the location filter), an optional design `style`, a category, optional status (e.g. "Upcoming"), a description and its images in `public/projects/<folder>/`. The first image is the cover.
- **Principal Architect:** awards, the book and press live under `principal`. Add YouTube videos to `videos` or podcast episodes to `podcasts` and those sections appear automatically.
- **Team, story, vision, mission and values:** under `studio`, `vision`, `mission` and `values`. All team members go in `members`.
- **Locations, project types and design styles** for the project filters: `locations`, `projectTypes`, `designStyles`.
- **Clarity and Commitment** (transparency and services): `clarity` and `commitment`.

## Home page

The home page (`src/home.tsx`, styled in `src/home.css`) has an introduction followed by four numbered sheets, each with a folder tab: **01 Creativity** (a gallery of selected projects), **02 Clarity** (how a project is managed, stage by stage), **03 Commitment** (architecture → interiors → construction) and **04 Contact**. The three principles are set in split-flap type. A floating index shows the current section.

Choose the gallery's projects in `FEATURED` and the intro photograph in `INTRO_IMAGE`, both at the top of their sections in `src/home.tsx`.

## Pages

- **Home** (`src/home.tsx`): the sheets above.
- **Portfolio** (`/portfolio`): every project, filtered by location, project type and design style. Filters are kept in the address (e.g. `/portfolio?location=noida&style=classical`) so a filtered view can be shared. Each project has its own page at `/portfolio/<slug>`.
- **Services** (`/services`): the three principles as folders: **Creativity** (approach, technology and selected work; choose the projects in `CREATIVITY_WORK` in `src/folders.tsx`), **Clarity** (fee, drawings, tasks, vendors) and **Commitment** (architecture, interiors and the construction service levels).
- **About** (`/about`): the studio, its mission, vision and values, and the Principal Architect.
- **Team** (`/team`): the Principal Architect in full (education, experience, awards, book, media), then the team's experience, size, growth and all members.
- **Principal Architect**, **Location** and **Contact** pages as before.

The About, Team and Services pages show their content as open folders (`src/folders.tsx`, `src/folders.css`); each folder's subsections are listed in `src/folder-data.ts`. Old `/projects` links redirect to `/portfolio`, and `/studio` to `/about`.

The contact form opens the visitor's email app addressed to the studio; there's no server. A short logo animation plays once per visit.

Every page ends with the contact sheet as its footer (`Footer` in `src/components.tsx`): client and vendor enquiries, the studio's address, the Principal Architect, email, phones and social links. On the home page it is section 04 of the folder stack.
