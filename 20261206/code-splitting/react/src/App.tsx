import { lazy, Suspense } from 'react'
import { Link, Route, Routes, useLocation } from 'react-router'

const Home = lazy(() => import('./views/Home'))
const About = lazy(() => import('./views/About'))

export default function App() {
  const location = useLocation()

  return (
    <>
      <h1>React · Code Splitting</h1>
      <p>
        <strong>Current route:</strong> {location.pathname}
      </p>
      <nav>
        <Link to="/">Home</Link>
        <Link to="/about">About</Link>
      </nav>
      <main>
        <Suspense fallback={<p>Loading…</p>}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
          </Routes>
        </Suspense>
      </main>
    </>
  )
}
