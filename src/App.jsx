// App.jsx
import React, { Fragment, useState, useRef, useLayoutEffect, useEffect, useCallback, lazy, Suspense } from "react";
import "./App.css";
import { projects } from "./projects";

/* -------------------------
   Project Card
------------------------- */
function ProjectCard({ project, onClick }) {
  return (
    <div
      className="project-card"
      onClick={() => onClick(project)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") onClick(project);
      }}
    >
      <div
        className={`project-card__media${
          project.imageFit === "contain" ? " project-card__media--contain" : ""
        }`}
      >
        <img
          className="project-card__img"
          src={project.image}
          alt={project.title}
          loading="lazy"
          decoding="async"
        />
        {/* Preview clip autoplays (muted, looping) over the still image. */}
        {project.previewVideo && (
          <video
            className="project-card__video"
            src={project.previewVideo}
            poster={project.image}
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            aria-hidden="true"
          />
        )}
      </div>
      <div className="project-card__caption">
        <h3 className="project-card__title">{project.title}</h3>
        {project.highlight && (
          <p className="project-card__highlight">{project.highlight}</p>
        )}
      </div>
    </div>
  );
}

/* -------------------------
   Project Grid
------------------------- */
function ProjectGrid({ projects, onCardClick }) {
  return (
    <section className="projects-grid" aria-label="projects list">
      {projects.map((p) => (
        <ProjectCard
          key={p.id}
          project={p}
          onClick={onCardClick}
        />
      ))}
    </section>
  );
}

/* -------------------------
   Lightbox
------------------------- */
function Lightbox({ image, onClose }) {
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [onClose]);

  return (
    <div
      className="lightbox"
      role="dialog"
      aria-modal="true"
      aria-label="Enlarged image"
      onClick={onClose}
    >
      <button className="lightbox__close" onClick={onClose} aria-label="Close image">
        ×
      </button>
      <img src={image.src} alt={image.alt} />
    </div>
  );
}

/* -------------------------
   Interactive demo (click to load)
   The demo code and p5 are only downloaded after the visitor presses start.
------------------------- */
const DEMOS = {
  sketchAndRepeat: lazy(() => import("./sketches/sketchAndRepeat/SketchAndRepeat.jsx")),
  torusSlice: lazy(() => import("./sketches/torusSlice/TorusSlice.jsx")),
};

function InteractiveDemo({ demo }) {
  const [open, setOpen] = useState(false);
  const Demo = DEMOS[demo.id];
  if (!Demo) return null;

  return (
    <section className="demo">
      {demo.intro ? (
        <p className="demo__desc">{demo.intro}</p>
      ) : (
        <>
          <h3 className="demo__title">{demo.title}</h3>
          {demo.description && <p className="demo__desc">{demo.description}</p>}
        </>
      )}
      {!open ? (
        <button className="demo__start" onClick={() => setOpen(true)}>
          ▶ {demo.cta || "Try it"}
        </button>
      ) : (
        <>
          <Suspense fallback={<p className="demo__loading">Loading…</p>}>
            <Demo />
          </Suspense>
          <button className="back-link" onClick={() => setOpen(false)}>
            Close demo
          </button>
        </>
      )}
    </section>
  );
}

/* -------------------------
   Project Detail
------------------------- */
function ProjectDetail({ project, onBack }) {
  const [zoomed, setZoomed] = useState(null);

  // Esc goes back, unless the lightbox is open (it handles Esc itself).
  useEffect(() => {
    if (zoomed) return;
    const onKey = (e) => {
      if (e.key === "Escape") onBack();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [zoomed, onBack]);

  if (!project) return null;

  const zoomProps = (src, alt) => ({
    src,
    alt,
    className: "zoomable",
    tabIndex: 0,
    role: "button",
    onClick: () => setZoomed({ src, alt }),
    onKeyDown: (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        setZoomed({ src, alt });
      }
    },
  });

  const mediaBlock = project.video ? (
    <div className="video-wrapper">
      <iframe
        src={project.video}
        title={`${project.title} video`}
        frameBorder="0"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
      />
    </div>
  ) : project.image ? (
    <div className="image-wrapper">
      <img {...zoomProps(project.image, `${project.title} preview`)} />
    </div>
  ) : null;

  const demos =
    project.interactive &&
    [].concat(project.interactive).map((demo) => (
      <InteractiveDemo key={demo.id} demo={demo} />
    ));

  const contributions = project.contributions && (
    <div className="contributions">
      <strong>{project.contributionsHeading || "Contributions:"}</strong>
      <ul>
        {project.contributions.map((c, i) => (
          <li key={i}>{c}</li>
        ))}
      </ul>
    </div>
  );

  const gallery = project.images && project.images.length > 0 && (
    <div className="gallery">
      <div className="image-gallery">
        {project.images.map((img, i) => (
          <img
            key={i}
            {...zoomProps(img, `${project.title} gallery ${i}`)}
            loading="lazy"
            decoding="async"
          />
        ))}
      </div>
    </div>
  );

  const linkRow = project.links && (
    <p className="detail-links">
      {project.links.map((l) => (
        <a key={l.url} href={l.url} target="_blank" rel="noopener noreferrer">
          {l.title}
        </a>
      ))}
    </p>
  );

  // "story" layout: title, tagline, co-creators, photos, a short overview, then
  // the work told in order (each demo introduced by a paragraph), contributions,
  // links and video. A project without photos shows its card image instead.
  if (project.layout === "story") {
    const topMedia = gallery || (!project.video && !project.hideTopMedia && mediaBlock);
    return (
      <section className="project-detail project-detail--story">
        <h2 className="detail-title">{project.title}</h2>
        <p className="detail-subtitle">{project.description}</p>
        {project.coCreators && (
          <p className="detail-meta detail-meta--cocreators">
            <strong>Co-creators:</strong> {project.coCreators.join(", ")}
          </p>
        )}
        {project.exhibitionCollaborators && (
          <p className="detail-meta detail-meta--cocreators">
            <strong>Exhibit collaborators:</strong>{" "}
            {project.exhibitionCollaborators.join(", ")}
          </p>
        )}
        {project.dates && (
          <p className="detail-meta">
            <strong>Dates:</strong> {project.dates}
          </p>
        )}
        {project.tools && (
          <p className="detail-meta">
            <strong>Tools:</strong> {project.tools.join(", ")}
          </p>
        )}
        {topMedia}
        {project.story &&
          project.story.map((para, i) => (
            <Fragment key={i}>
              <p className="story-text">
                {typeof para === "string" ? (
                  para
                ) : (
                  <>
                    {para.lead && <strong>{para.lead} </strong>}{para.text}
                    {para.link && (
                      <>
                        {" "}
                        <a href={para.link.url} target="_blank" rel="noopener noreferrer">
                          {para.link.title}
                        </a>
                      </>
                    )}
                  </>
                )}
              </p>
              {para.image && (
                <div className={`story-figures${para.small ? " story-figures--small" : ""}`}>
                  <img {...zoomProps(para.image, para.imageAlt || project.title)} loading="lazy" decoding="async" />
                  {para.image2 && (
                    <img {...zoomProps(para.image2, para.image2Alt || project.title)} loading="lazy" decoding="async" />
                  )}
                </div>
              )}
            </Fragment>
          ))}
        {project.bottomImages && (
          // side by side at equal height: each image's share of the row is its aspect ratio
          <div className="story-figures story-figures--row">
            {project.bottomImages.map((img) => (
              <img
                key={img.src}
                style={{ flex: img.ratio || 1 }}
                {...zoomProps(img.src, img.alt)}
                loading="lazy"
                decoding="async"
              />
            ))}
          </div>
        )}
        {project.videoAfterStory && project.video && mediaBlock}
        {demos}
        {contributions}
        {linkRow}
        {!project.videoAfterStory && project.video && mediaBlock}
        {project.credits && <p className="credits">{project.credits.join(" ")}</p>}

        <button className="back-link" onClick={onBack}>
          ← All projects
        </button>

        {zoomed && <Lightbox image={zoomed} onClose={() => setZoomed(null)} />}
      </section>
    );
  }

  return (
    <section className="project-detail">
      <h2 className="detail-title">{project.title}</h2>
      <p className="detail-subtitle">{project.description}</p>

      {/* media */}
      {project.video ? (
        <div className="video-wrapper">
          <iframe
            src={project.video}
            title={`${project.title} video`}
            frameBorder="0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>
      ) : project.image ? (
        <div className="image-wrapper">
          <img {...zoomProps(project.image, `${project.title} preview`)} />
        </div>
      ) : null}

      {project.interactive &&
        [].concat(project.interactive).map((demo) => (
          <InteractiveDemo key={demo.id} demo={demo} />
        ))}

      {/* meta */}
      {project.creator && (
        <p className="detail-meta">
          <strong>Creator:</strong> {project.creator}
        </p>
      )}

      {project.creators && (
        <p className="detail-meta">
          <strong>Creators:</strong> {project.creators.join(", ")}
        </p>
      )}

      {project.exhibitionCollaborators && (
        <p className="detail-meta">
          <strong>Exhibition Collaborators:</strong>{" "}
          {project.exhibitionCollaborators.join(", ")}
        </p>
      )}

      {project.dates && (
        <p className="detail-meta">
          <strong>Dates:</strong> {project.dates}
        </p>
      )}

      {project.tools && (
        <p className="detail-meta">
          <strong>Tools:</strong> {project.tools.join(", ")}
        </p>
      )}

      {/* contributions */}
      {project.contributions && (
        <div className="contributions">
          <strong>Contributions:</strong>
          <ul>
            {project.contributions.map((c, i) => (
              <li key={i}>{c}</li>
            ))}
          </ul>
        </div>
      )}

      {/* links */}
      {project.publication && (
        <div className="project-link">
          <a
            href={project.publication.url}
            target="_blank"
            rel="noopener noreferrer"
          >
            {project.publication.title}
          </a>
        </div>
      )}

      {project.axlab && (
        <div className="axlab-link">
          <a
            href={project.axlab.url}
            target="_blank"
            rel="noopener noreferrer"
          >
            {project.axlab.title}
          </a>
        </div>
      )}

      {/* gallery */}
      {project.images && project.images.length > 0 && (
        <div className="gallery">
          <div className="image-gallery">
            {project.images.map((img, i) => (
              <img
                key={i}
                {...zoomProps(img, `${project.title} gallery ${i}`)}
                loading="lazy"
                decoding="async"
              />
            ))}
          </div>
        </div>
      )}

      {/* credits */}
      {project.credits && (
        <p className="credits">{project.credits.join(" ")}</p>
      )}

      <button className="back-link" onClick={onBack}>
        ← All projects
      </button>

      {zoomed && <Lightbox image={zoomed} onClose={() => setZoomed(null)} />}
    </section>
  );
}

/* -------------------------
   Nav
------------------------- */
function Nav({ page, onNavigate }) {
  const go = (id) => (e) => {
    e.preventDefault();
    onNavigate(id);
  };
  const tab = (id, label) => (
    <a
      href={id === "about" ? "#about" : window.location.pathname}
      onClick={go(id)}
      className={page === id ? "is-active" : undefined}
      aria-current={page === id ? "page" : undefined}
    >
      {label}
    </a>
  );
  return (
    <nav className="site-nav">
      <a className="site-nav__brand" href={window.location.pathname} onClick={go("projects")}>
        Luke Jimenez
        <span className="site-nav__brand-suffix">'s Portfolio</span>
      </a>
      <div className="site-nav__links">
        {tab("projects", "Projects")}
        {tab("about", "About")}
        {/* Hidden for now:
        <a href="#experience">Experience</a>
        <a href="#education">Education</a>
        */}
      </div>
    </nav>
  );
}

/* -------------------------
   Hero
------------------------- */
function Hero() {
  return (
    <header id="hero" className="hero">
      <h1 className="hero__name">Luke Jimenez</h1>
      <p className="hero__tagline">
        I build tangible, actuated interfaces at AxLab — and I've shipped
        production software at Relativity.
      </p>
    </header>
  );
}

/* -------------------------
   About
------------------------- */
function About() {
  return (
    <section id="about" className="about">
      <h2 className="section-title">About</h2>
      <div className="about__body">
        <div className="about__text">
          <p>
            I’m Luke Jimenez, a fourth-year student at the University of
            Chicago studying Computer Science with a specialization in
            human-computer interaction.
          </p>
          <p>
            I’ve published at CHI and UIST, built robotic systems at{" "}
            <a
              href="https://www.axlab.cs.uchicago.edu/"
              target="_blank"
              rel="noopener noreferrer"
            >
              AxLab
            </a>
            , and shipped production AI features at Relativity.
          </p>
          <p>
            I graduate this coming March and am looking for full-time roles
            in Software Engineering and Interaction Design. If your team is
            hiring, please reach out!
          </p>
        </div>
        <img
          className="about__photo"
          src={`${import.meta.env.BASE_URL}assets/headshot.jpeg`}
          alt="Luke Jimenez"
          loading="lazy"
          decoding="async"
        />
      </div>
    </section>
  );
}

/* -------------------------
   Experience
------------------------- */
function Experience() {
  return (
    <section id="experience" className="experience">
      <h2 className="section-title">Experience</h2>

      <div className="entry">
        <div className="entry__header">
          <h3 className="entry__title">
            Software Engineering Intern — Relativity
          </h3>
          <span className="entry__dates">Jun 2026 – Aug 2026</span>
        </div>
      </div>

      <div className="entry">
        <div className="entry__header">
          <h3 className="entry__title">
            Undergraduate Researcher — AxLab (Actuated Experience Lab)
          </h3>
          <span className="entry__dates">Jun 2024 – May 2026</span>
        </div>
      </div>
    </section>
  );
}

/* -------------------------
   Education
------------------------- */
function Education() {
  return (
    <section id="education" className="education">
      <h2 className="section-title">Education</h2>
      <div className="entry">
        <div className="entry__header">
          <h3 className="entry__title">University of Chicago</h3>
          <span className="entry__dates">Sept 2023 – Mar 2027</span>
        </div>
        <p className="entry__subtitle">
          B.S. Computer Science (spec. HCI), Minor in Cognitive Science        </p>
      </div>
    </section>
  );
}

/* -------------------------
   Contact
------------------------- */
function Contact() {
  return (
    <section id="contact" className="contact">
      <h2 className="section-title">Contact</h2>
      <div className="contact__links">
        <a href="mailto:jimenezluken@gmail.com">Email</a>
        <a
          href="https://www.linkedin.com/in/luke-jimenez/"
          target="_blank"
          rel="noopener noreferrer"
        >
          LinkedIn
        </a>
        <a
          href="https://github.com/lukejimenez"
          target="_blank"
          rel="noopener noreferrer"
        >
          GitHub
        </a>
        <a
          href={`${import.meta.env.BASE_URL}resume.pdf`}
          target="_blank"
          rel="noopener noreferrer"
        >
          Resume
        </a>
      </div>
    </section>
  );
}

/* -------------------------
   APP
------------------------- */
// The current page lives in the URL so reloads (or the dev server re-optimizing
// a dependency) land on the same page and Back/Forward work:
//   (no hash) -> Projects, #about -> About, #project-<id> -> a project.
const projectFromHash = () => {
  const m = window.location.hash.match(/^#project-(\d+)$/);
  return m ? projects.find((p) => String(p.id) === m[1]) || null : null;
};
const pageFromHash = () => (window.location.hash === "#about" ? "about" : "projects");
const homeUrl = () => window.location.pathname + window.location.search;

export default function App() {
  const [selectedProject, setSelectedProject] = useState(projectFromHash);
  const [page, setPage] = useState(pageFromHash); // 'projects' | 'about'
  const gridScrollY = useRef(0); // where the Projects grid was left
  const openedFromGrid = useRef(false); // true when this project was opened by a click (so Back can pop history)

  // Back/Forward (and any hash change) re-syncs everything from the URL
  useEffect(() => {
    const onPop = () => {
      setSelectedProject(projectFromHash());
      setPage(pageFromHash());
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  // Return to the grid: pop the history entry we pushed when the project was
  // opened, or (if the page was loaded straight onto a project) just clear the hash.
  const leaveProject = useCallback(() => {
    if (openedFromGrid.current) {
      openedFromGrid.current = false;
      window.history.back(); // the popstate handler clears the project
    } else {
      window.history.replaceState(null, '', homeUrl());
      setSelectedProject(null);
    }
  }, []);

  // Projects and About open at the top; the grid restores where it was left
  // after viewing a project. 'instant' overrides the smooth scrolling in CSS.
  useLayoutEffect(() => {
    const top = selectedProject || page === 'about' ? 0 : gridScrollY.current;
    window.scrollTo({ top, behavior: 'instant' });
  }, [selectedProject, page]);

  // Top-bar tabs
  const navigate = (id) => {
    const onThatPage = !selectedProject && page === id;
    if (onThatPage) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (!selectedProject && page === 'projects') gridScrollY.current = window.scrollY;
    if (id === 'projects') gridScrollY.current = 0;
    openedFromGrid.current = false;
    window.history.pushState(null, '', id === 'about' ? '#about' : homeUrl());
    setSelectedProject(null);
    setPage(id);
  };

  const openProject = (project) => {
    gridScrollY.current = window.scrollY;
    openedFromGrid.current = true;
    window.history.pushState(null, '', `#project-${project.id}`);
    setSelectedProject(project);
  };

  return (
    <>
    <Nav page={selectedProject ? 'projects' : page} onNavigate={navigate} />
    <div className="App">
      {selectedProject ? (
        <ProjectDetail project={selectedProject} onBack={leaveProject} />
      ) : page === 'about' ? (
        <>
          <About />
          <Contact />
        </>
      ) : (
        <section className="projects-section" aria-label="Projects">
          <ProjectGrid projects={projects} onCardClick={openProject} />
        </section>
      )}
      {/* Hidden for now: <Hero />, <Experience />, <Education /> */}
    </div>
    </>
  );
}
