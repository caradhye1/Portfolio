import { useState, useRef, useLayoutEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './Projects.css';
import { DoodleFlowchart, DoodlePencil, DoodleGear } from './Doodles';
import { useAdminContent } from '../admin/useAdminContent.js';
import { EditableText } from '../admin/EditableText.jsx';
import { EditableImage } from '../admin/EditableImage.jsx';
import { useAdmin } from '../admin/AdminContext.jsx';
import { openCaseStudy, coverTransitionName, forgetReturn, keepInView, placeCard } from '../caseStudyNav';

const FALLBACK_PROJECTS = [
  {
    title: 'Yonder AI',
    subtitle: 'Social Media Intelligence for Brands',
    image: '/uploads/yonder-ai-narrative-card.png',
    wip: false,
    slug: 'yonder-ai',
  },
  {
    title: 'Upwork Browse Experience',
    subtitle: 'Improving Discovery for Clients',
    image: '/uploads/Universal Browse UX Review 3.png',
    wip: false,
    slug: 'upwork-browse',
  },
  {
    title: 'Kroger AI Insights',
    subtitle: 'First to Market AI Insights for CPGs',
    image: '/uploads/kroger-ai-insights-card.png',
    wip: true,
    slug: 'kroger-ai',
  },
  {
    title: 'Right Reach',
    subtitle: 'Online Financial Assessment App by Greenpath Financial Wellness',
    image: 'https://static.wixstatic.com/media/a0fcc9_e8b3630664fc47f99466a8055858d52b~mv2.png',
    wip: false,
    slug: 'right-reach',
  },
  {
    title: 'DTE Insight',
    subtitle: 'Energy Management App for Behavioral Savings',
    image: 'https://static.wixstatic.com/media/a0fcc9_49c6223098b8453a9970025226668027~mv2.png',
    wip: false,
    slug: 'dte-insight',
  },
];

// The first paint uses FALLBACK_PROJECTS until the content API answers, so keep it in the same order as
// server/data/projects.json. The active card is kept by slug, so it stays put if the order ever differs.
//
// returning: { slug, top } for the case study the visitor is coming back from (see HomePage). Its card is selected
// and scrolled back to where it was in the same render, so the browser can move the hero image back into it.
// Below 1100px a stacked list of cards replaces the tabs; keep in step with the breakpoint in Projects.css
const NARROW = '(max-width: 1099px)';

// An outcome still marked [COPY TBD] shows only in admin mode, where it can be filled in
const showOutcome = (project, isAdmin) => project.outcome && (isAdmin || !project.outcome.includes('[COPY TBD]'));

export default function Projects({ returning = null }) {
  const returnSlug = returning?.slug ?? null;
  const navigate = useNavigate();
  const { data, loading, updateField } = useAdminContent('projects');
  // Load case studies ahead of a click, so an in-app case study opens with its hero image already rendered
  useAdminContent('caseStudies');
  const { isAdmin } = useAdmin();
  const [activeSlug, setActiveSlug] = useState(returnSlug);
  const imageWrapRef = useRef(null);
  const cardImageRefs = useRef({});
  const [animKey, setAnimKey] = useState(0);

  const projects = data ?? FALLBACK_PROJECTS;
  const activeIdx = Math.max(0, projects.findIndex((p) => p.slug === activeSlug));

  useLayoutEffect(() => {
    if (!returning) return undefined;
    forgetReturn();
    const cardEl = () => (window.matchMedia(NARROW).matches ? cardImageRefs.current[returning.slug] : imageWrapRef.current);
    return keepInView(cardEl, (el) => placeCard(el, returning.top));
  }, [returning]);

  const handleTabClick = (i) => {
    if (i === activeIdx) return;
    setActiveSlug(projects[i].slug);
    setAnimKey((k) => k + 1);
  };

  const handleViewStudy = (e) => {
    e.preventDefault();
    openCaseStudy(projects[activeIdx].slug, navigate, imageWrapRef.current?.getBoundingClientRect().top);
  };

  const active = projects[activeIdx];

  return (
    <section className="projects" id="projects">
      <div className="projects-doodles" aria-hidden="true">
        <DoodleFlowchart className="doodle--projects-flowchart" />
        <DoodlePencil className="doodle--projects-pencil" />
        <DoodleGear className="doodle--projects-gear" />
      </div>
      <div className="projects-wrap">
        <h2 className="section-title">Case studies</h2>
        <p className="projects-subtitle">Selected product portfolio</p>

        <div className="projects-tabs">
          <div className="projects-tab-list" role="tablist">
            {projects.map((project, i) => (
              <button
                key={i}
                role="tab"
                aria-selected={i === activeIdx}
                className={`projects-tab ${i === activeIdx ? 'projects-tab--active' : ''}`}
                onClick={() => handleTabClick(i)}
              >
                <span className="projects-tab-subtitle">
                  {isAdmin ? (
                    <EditableText
                      value={project.subtitle}
                      onSave={(val) => updateField(`${i}.subtitle`, val)}
                      multiline={false}
                    />
                  ) : project.subtitle}
                </span>
                <span className="projects-tab-company">
                  {isAdmin ? (
                    <EditableText
                      value={project.title}
                      onSave={(val) => updateField(`${i}.title`, val)}
                      multiline={false}
                    />
                  ) : project.title}
                  {project.wip && <span className="projects-tab-wip">WIP</span>}
                </span>
                {showOutcome(project, isAdmin) && (
                  <span className="projects-tab-outcome">
                    {isAdmin ? (
                      <EditableText
                        value={project.outcome}
                        onSave={(val) => updateField(`${i}.outcome`, val)}
                        multiline={false}
                      />
                    ) : project.outcome}
                  </span>
                )}
              </button>
            ))}
          </div>

          <div className={`projects-tab-panel${returnSlug && animKey === 0 ? ' projects-tab-panel--settled' : ''}`} key={animKey}>
            <a
              href={`/case-study/${active.slug}`}
              onClick={handleViewStudy}
              className="projects-tab-image-link"
            >
              <div className="projects-tab-image-wrap" ref={imageWrapRef}>
                {isAdmin ? (
                  <EditableImage
                    src={active.image}
                    alt={active.title}
                    imgClassName="projects-tab-img"
                    onSrcChange={(url) => updateField(`${activeIdx}.image`, url)}
                  />
                ) : (
                  // Shares its view-transition-name with the case study's hero image (see caseStudyNav.js)
                  <img
                    src={active.image}
                    alt={active.title}
                    className="projects-tab-img"
                    style={{ viewTransitionName: coverTransitionName(active.slug) }}
                  />
                )}
              </div>
            </a>
          </div>
        </div>

        {/* Below 1100px: every case study as its own card, its title and details above the image */}
        <ul className="projects-cards">
          {projects.map((project) => (
            <li key={project.slug}>
              <a
                href={`/case-study/${project.slug}`}
                className="projects-card"
                onClick={(e) => {
                  e.preventDefault();
                  openCaseStudy(project.slug, navigate, cardImageRefs.current[project.slug]?.getBoundingClientRect().top);
                }}
              >
                <div className="projects-tab-image-wrap" ref={(el) => { cardImageRefs.current[project.slug] = el; }}>
                  <img
                    src={project.image}
                    alt=""
                    loading="lazy"
                    className="projects-tab-img"
                    style={{ viewTransitionName: coverTransitionName(project.slug) }}
                  />
                </div>
                <span className="projects-tab-subtitle">{project.subtitle}</span>
                <span className="projects-tab-company">
                  {project.title}
                  {project.wip && <span className="projects-tab-wip">WIP</span>}
                </span>
                {showOutcome(project, isAdmin) && <span className="projects-tab-outcome">{project.outcome}</span>}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
