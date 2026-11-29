import { useEffect, useRef, useState } from 'react';
import './CaseStudyStory.css';

// Story layout for a case study: rationale-led chapters, each with one small interaction.
// All copy and image data comes from the case study's `story` object. Nothing is hardcoded here.

const BackIcon = ({ size = 20 }) => (
  <svg width={size} height={size} viewBox="0 0 20 20" fill="none" aria-hidden="true">
    <path d="M13 4L7 10L13 16" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

function Img({ item, className }) {
  return <img className={className} src={item.image} width={item.width} height={item.height} alt={item.alt} />;
}

function Segmented({ items, active, onSelect, label, className = 'story-toggle', render }) {
  return (
    <div className={className} role="group" aria-label={label}>
      {items.map((it, i) => (
        <button key={it.label} type="button" aria-pressed={active === i} onClick={() => onSelect(i)}>
          {render ? render(it) : it.label}
        </button>
      ))}
    </div>
  );
}

function ChapterHead({ eyebrow, title, intro, id }) {
  return (
    <div className="story-chapter__head">
      <p className="story-eyebrow">{eyebrow}</p>
      <h2 className="story-h2" id={id}>{title}</h2>
      {intro && <p className="story-body">{intro}</p>}
    </div>
  );
}

function Approach({ data }) {
  const initial = Math.max(0, data.modes.findIndex((m) => m.owned));
  const [mode, setMode] = useState(initial);
  const m = data.modes[mode];
  return (
    <section className="story-chapter" aria-labelledby="story-approach">
      <ChapterHead eyebrow={data.eyebrow} title={data.title} id="story-approach" />
      <p className="story-quote">{data.quote}</p>
      <p className="story-source">{data.source}</p>
      <div className="story-chain">
        {data.chain.map((c) => (
          <div className="story-chain__step" key={c.label}>
            <p className="story-eyebrow">{c.label}</p>
            {c.title && <h3 className="story-h3 story-h3--sm">{c.title}</h3>}
            {c.text && <p className="story-small">{c.text}</p>}
            {c.list && <ol className="story-small story-list">{c.list.map((li) => <li key={li}>{li}</li>)}</ol>}
          </div>
        ))}
      </div>
      <div className="story-modes">
        <div className="story-stack">
          <h3 className="story-h3">{data.modesTitle}</h3>
          <p className="story-small">{data.modesIntro}</p>
          <Segmented
            items={data.modes} active={mode} onSelect={setMode} label={data.modesTitle} className="story-seg-list"
            render={(it) => <>{it.label}<span className="story-seg__tag">{it.tag}</span></>}
          />
        </div>
        <div className="story-panel story-mode-detail" aria-live="polite">
          {m.owned && <span className="story-pill">{data.ownedLabel}</span>}
          <p className="story-eyebrow">{m.tag}</p>
          <h3 className="story-h3 story-h3--lg">{m.title}</h3>
          <p className="story-body">{m.text}</p>
        </div>
      </div>
    </section>
  );
}

function Hierarchy({ data }) {
  const [level, setLevel] = useState(0);
  const l = data.levels[level];
  return (
    <section className="story-chapter" aria-labelledby="story-hierarchy">
      <ChapterHead eyebrow={data.eyebrow} title={data.title} intro={data.intro} id="story-hierarchy" />
      <ol className="story-flow" aria-label="Client flow">
        {data.flow.map((f, i) => (
          <li key={f}>
            {i > 0 && <span className="story-flow__arrow" aria-hidden="true">→</span>}
            <span className={`story-flow__node${f === data.flowKey ? ' is-key' : ''}`}>{f}</span>
          </li>
        ))}
      </ol>
      <Segmented items={data.levels} active={level} onSelect={setLevel} label="Hierarchy level" className="story-levels" />
      <div className="story-figure"><Img item={l} /></div>
      <p className="story-body story-level-copy" aria-live="polite">{l.text}</p>
    </section>
  );
}

function AnnotatedPage({ data }) {
  const [active, setActive] = useState(null);
  const frameRef = useRef(null);
  const pageRef = useRef(null);
  const noteRefs = useRef([]);
  const pct = (y) => (y / data.sourceHeight) * 100;

  const select = (i, from) => {
    setActive(i);
    const frame = frameRef.current, page = pageRef.current;
    if (from === 'note' && frame && page) {
      const top = (data.notes[i].y / data.sourceHeight) * page.offsetHeight - frame.clientHeight / 3;
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      frame.scrollTo({ top: Math.max(0, top), behavior: reduce ? 'auto' : 'smooth' });
    }
    if (from === 'marker') noteRefs.current[i]?.scrollIntoView({ block: 'nearest' });
  };

  return (
    <section className="story-chapter" aria-labelledby="story-page">
      <ChapterHead eyebrow={data.eyebrow} title={data.title} intro={data.intro} id="story-page" />
      <div className="story-annot">
        <div className="story-annot__frame" ref={frameRef} tabIndex={0} aria-label={`${data.title}: scrollable page`}>
          <div className="story-annot__page" ref={pageRef}>
            <Img item={data} />
            {data.notes.map((n, i) => (
              <button
                key={n.title} type="button" className="story-marker" style={{ top: `${pct(n.y)}%` }}
                aria-pressed={active === i} aria-label={`Note ${i + 1}: ${n.title}`} onClick={() => select(i, 'marker')}
              >{i + 1}</button>
            ))}
          </div>
        </div>
        <div className="story-notes" role="group" aria-label="Annotations">
          {data.notes.map((n, i) => (
            <button
              key={n.title} type="button" className="story-note" ref={(el) => { noteRefs.current[i] = el; }}
              aria-pressed={active === i} onClick={() => select(i, 'note')}
            >
              <span className="story-note__num">{i + 1}</span>
              <span><strong>{n.title}</strong>{n.text}</span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

function Card({ data }) {
  const [part, setPart] = useState(null);
  const [variant, setVariant] = useState(0);
  const a = data.anatomy;
  return (
    <section className="story-chapter" aria-labelledby="story-card">
      <ChapterHead eyebrow={data.eyebrow} title={data.title} intro={data.intro} id="story-card" />
      <div className="story-card-grid">
        <div>
          <div className="story-anatomy">
            <div className="story-anatomy__card">
              <Img item={a} />
              {a.parts.map((p, i) => (
                <button
                  key={p.title} type="button" className="story-marker story-marker--free"
                  style={{ left: `${p.x}%`, top: `${p.y}%` }} aria-pressed={part === i}
                  aria-label={`${i + 1}: ${p.title}`} onClick={() => setPart(i)}
                >{i + 1}</button>
              ))}
            </div>
          </div>
          <div className="story-parts" role="group" aria-label="Card anatomy">
            {a.parts.map((p, i) => (
              <button key={p.title} type="button" className="story-note story-note--tight" aria-pressed={part === i} onClick={() => setPart(i)}>
                <span className="story-note__num">{i + 1}</span>
                <span><strong>{p.title}</strong>{p.text}</span>
              </button>
            ))}
          </div>
        </div>
        <div className="story-stack">
          <h3 className="story-h3">{data.compareTitle}</h3>
          <p className="story-small">{data.compareText}</p>
          <Segmented items={data.variants} active={variant} onSelect={setVariant} label={data.compareTitle} />
          <div className="story-compare"><Img item={data.variants[variant]} /></div>
          <div className="story-dissent">
            <p className="story-eyebrow">{data.dissent.label}</p>
            <p className="story-small">{data.dissent.text}</p>
          </div>
        </div>
      </div>
      <div className="story-variant">
        <Img item={data.setAside} />
        <div className="story-stack">
          <p className="story-eyebrow">{data.setAside.label}</p>
          <h3 className="story-h3">{data.setAside.title}</h3>
          <p className="story-small">{data.setAside.text}</p>
        </div>
      </div>
    </section>
  );
}

function Preview({ data }) {
  const [open, setOpen] = useState(false);
  const openRef = useRef(null);
  const closeRef = useRef(null);
  const first = useRef(true);

  useEffect(() => {
    if (first.current) { first.current = false; return; }
    (open ? closeRef : openRef).current?.focus({ preventScroll: true });
  }, [open]);

  const h = data.hit;
  return (
    <section className="story-chapter" aria-labelledby="story-preview">
      <div className="story-split">
        <div className="story-stack">
          <p className="story-eyebrow">{data.eyebrow}</p>
          <h2 className="story-h2" id="story-preview">{data.title}</h2>
          <p className="story-body">{data.text}</p>
          <p className="story-small">{data.hint}</p>
        </div>
        <div
          className={`story-stage${open ? ' is-open' : ''}`}
          onKeyDown={(e) => { if (e.key === 'Escape' && open) setOpen(false); }}
        >
          <Img item={data.background} />
          {!open && (
            <button
              ref={openRef} type="button" className="story-stage__hit" aria-expanded={false} aria-controls="story-pane"
              style={{ left: `${h.left}%`, top: `${h.top}%`, width: `${h.width}%`, height: `${h.height}%` }}
              onClick={() => setOpen(true)}
            ><span>{data.openLabel}</span></button>
          )}
          <div className="story-stage__scrim" aria-hidden="true" />
          <div className="story-stage__pane" id="story-pane" role="region" aria-label={data.pane.alt.split(':')[0]}>
            <Img item={data.pane} />
          </div>
          {open && <button ref={closeRef} type="button" className="story-stage__close" onClick={() => setOpen(false)}>{data.closeLabel}</button>}
        </div>
      </div>
    </section>
  );
}

function Concepts({ data }) {
  const [c, setC] = useState(0);
  return (
    <section className="story-chapter" aria-labelledby="story-concepts">
      <ChapterHead eyebrow={data.eyebrow} title={data.title} intro={data.intro} id="story-concepts" />
      <Segmented items={data.items} active={c} onSelect={setC} label="Concept" />
      <div className="story-figure story-concept" tabIndex={0} aria-label={`${data.items[c].label}: scrollable`}>
        <Img item={data.items[c]} />
      </div>
      <div className="story-research">
        {data.research.map((r) => (
          <div className="story-panel story-stack" key={r.label}>
            <p className="story-eyebrow">{r.label}</p>
            {r.stat && <p className="story-stat">{r.stat}</p>}
            {r.text && <p className="story-small">{r.text}</p>}
            {r.list && <ul className="story-small story-list">{r.list.map((li) => <li key={li}>{li}</li>)}</ul>}
          </div>
        ))}
      </div>
      {data.outcomes?.length > 0 && (
        <div className="story-outcomes">
          {data.outcomes.map((o) => (
            <div className="story-panel story-stack" key={o.label}>
              <p className="story-eyebrow">{o.label}</p>
              <p className="story-small">{o.text}</p>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

export default function CaseStudyStory({ study, onBack, nextProject }) {
  const s = study.story;
  return (
    <section className="case-study case-study--page cs-story">
      <div className="story-wrap">
        <a href="/#projects" onClick={onBack} className="story-backlink"><BackIcon />Back to Case Studies</a>

        <header className="story-hero">
          <p className="story-eyebrow">{s.eyebrow}</p>
          <h1 className="story-h1">{study.title}</h1>
          <p className="story-lede">{s.lede}</p>
          <dl className="story-meta">
            {s.meta.map((m) => (
              <div key={m.label}><dt className="story-eyebrow">{m.label}</dt><dd>{m.value}</dd></div>
            ))}
          </dl>
          {s.prototypeUrl && (
            <div className="story-cluster">
              <a className="btn-primary" href={s.prototypeUrl} target="_blank" rel="noopener noreferrer">
                {s.prototypeLabel}<span className="story-visually-hidden"> (opens in a new tab)</span>
              </a>
            </div>
          )}
        </header>

        <Approach data={s.approach} />
        <Hierarchy data={s.hierarchy} />
        <AnnotatedPage data={s.page} />
        <Card data={s.card} />
        <Preview data={s.preview} />
        <Concepts data={s.concepts} />

        <div className="case-study-bottom-nav">
          <a href="/#projects" onClick={onBack} className="story-backlink"><BackIcon />Back to Case Studies</a>
          {nextProject && (
            <a href={`/case-study/${nextProject.slug}`} className="story-backlink cs-next-link">
              Next Case Study
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                <path d="M7 4L13 10L7 16" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </a>
          )}
        </div>
      </div>
    </section>
  );
}
