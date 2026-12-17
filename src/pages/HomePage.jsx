import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import Hero from '../components/Hero';
import Brands from '../components/Brands';
import Recommendations from '../components/Recommendations';
import Projects from '../components/Projects';
import Contact from '../components/Contact';
import { returningCaseStudy, keepInView } from '../caseStudyNav';

export default function HomePage() {
  const wrapRef = useRef(null);
  const location = useLocation();
  // Coming back from a case study opened from its card: Projects lands on that card instead of the section top
  const [returning] = useState(returningCaseStudy);
  const returnSlug = returning?.slug ?? null;

  // Scroll to projects section when navigating back from case study
  useEffect(() => {
    if (location.state?.scrollTo === 'projects') {
      if (!returnSlug) document.getElementById('projects')?.scrollIntoView({ behavior: 'instant' });
      // Clear the state so refresh doesn't re-scroll. Keep the router's own entries (key, index) in place.
      window.history.replaceState({ ...window.history.state, usr: null }, '');
    }
  }, [location.state, returnSlug]);

  // Full page loads of /#projects (e.g. the back link on a hosted case study).
  // Content loads async, so keep the section in view while the layout settles, until the user scrolls.
  useEffect(() => {
    if (location.hash !== '#projects' || returnSlug) return undefined;
    return keepInView(() => document.getElementById('projects'));
  }, [location.hash, returnSlug]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('fade-up-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -60px 0px' }
    );

    const timer = setTimeout(() => {
      if (wrapRef.current) {
        wrapRef.current.querySelectorAll('.fade-up-section').forEach((el) => {
          observer.observe(el);
        });
      }
    }, 100);

    return () => {
      clearTimeout(timer);
      observer.disconnect();
    };
  }, []);

  return (
    <div ref={wrapRef}>
      <Hero />
      <div className={`fade-up-section${returnSlug ? ' fade-up-visible' : ''}`}><Projects returning={returning} /></div>
      <div className="fade-up-section"><Brands /></div>
      <div className="fade-up-section"><Recommendations /></div>
      <div className="fade-up-section"><Contact /></div>
    </div>
  );
}
