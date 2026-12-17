import './App.css';
import { useEffect, useLayoutEffect } from 'react';
import { createBrowserRouter, RouterProvider, Outlet, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import HomePage from './pages/HomePage';
import PhotographyPage from './pages/PhotographyPage';
import PublicationsPage from './pages/PublicationsPage';
import CaseStudyPage from './pages/CaseStudyPage';
import CVPage from './pages/CVPage';
import AdminLogin from './admin/AdminLogin.jsx';
import { AdminProvider } from './admin/AdminContext.jsx';
import { AdminBar } from './admin/AdminBar.jsx';
import { EXTERNAL_CASE_STUDIES, trackPath } from './caseStudyNav';

const LANDED_ON = window.location.pathname;

// The server serves the standalone HTML at `path` (vercel.json rewrite). Arriving here by client-side
// navigation, reload so the server answers; if the SPA got the first load anyway (vite dev), open the file.
function ExternalCaseStudy({ path, file }) {
  useEffect(() => { window.location.replace(LANDED_ON === path ? file : path); }, [path, file]);
  return null;
}

function Layout() {
  const { pathname } = useLocation();
  // Runs after the new page's own effects, so the homepage can still see which route it came from
  useLayoutEffect(() => { trackPath(pathname); }, [pathname]);
  return (
    <>
      <Navbar />
      <main>
        <Outlet />
      </main>
      <Footer />
      <AdminBar />
    </>
  );
}

// A data router, for its view transitions: opening an in-app case study from its card moves the card image into
// the hero, and the Back button runs it in reverse
const router = createBrowserRouter([
  {
    element: <Layout />,
    children: [
      { path: '/', element: <HomePage /> },
      { path: '/photography', element: <PhotographyPage /> },
      { path: '/publications', element: <PublicationsPage /> },
      { path: '/cv', element: <CVPage /> },
      ...Object.entries(EXTERNAL_CASE_STUDIES).map(([slug, file]) => ({
        path: `/case-study/${slug}`,
        element: <ExternalCaseStudy path={`/case-study/${slug}`} file={file} />,
      })),
      { path: '/case-study/:slug', element: <CaseStudyPage /> },
      { path: '/admin', element: <AdminLogin /> },
    ],
  },
]);

function App() {
  return (
    <AdminProvider>
      <RouterProvider router={router} />
    </AdminProvider>
  );
}

export default App;
