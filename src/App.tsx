import { BrowserRouter, Navigate, Route, Routes, useLocation, useParams } from 'react-router-dom'
import { Layout } from './components'
import { About, Contact, Home, Location, NotFound, Portfolio, PrincipalArchitect, ProjectDetail, ServicesPage, Team } from './pages'

/** Old /projects links (and their filters or project pages) now live under /portfolio. */
function ToPortfolio() {
  const { slug } = useParams()
  const { search } = useLocation()
  return <Navigate to={`/portfolio${slug ? `/${slug}` : ''}${search}`} replace />
}

export default function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, '')}>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="portfolio" element={<Portfolio />} />
          <Route path="portfolio/:slug" element={<ProjectDetail />} />
          <Route path="projects" element={<ToPortfolio />} />
          <Route path="projects/:slug" element={<ToPortfolio />} />
          <Route path="services" element={<ServicesPage />} />
          <Route path="about" element={<About />} />
          <Route path="team" element={<Team />} />
          <Route path="studio" element={<Navigate to="/about" replace />} />
          <Route path="principal-architect" element={<PrincipalArchitect />} />
          <Route path="location" element={<Location />} />
          <Route path="contact" element={<Contact />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
