// App.jsx
import React, { useState, useRef, useLayoutEffect, useEffect } from "react";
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
      <img
        className="project-card__img"
        src={project.image}
        alt={project.title}
        loading="lazy"
        decoding="async"
      />
      <div className="project-card__overlay">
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
   Project Detail
------------------------- */
function ProjectDetail({ project, onBack }) {
  const [zoomed, setZoomed] = useState(null);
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

  return (
    <section className="project-detail">
      <button
        className="back-btn"
        onClick={onBack}
        aria-label="Back to projects"
      >
        ← Back
      </button>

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

      {zoomed && <Lightbox image={zoomed} onClose={() => setZoomed(null)} />}
    </section>
  );
}

/* -------------------------
   Nav
------------------------- */
function Nav() {
  return (
    <nav className="site-nav">
      <a
        className="site-nav__brand"
        href="#hero"
        onClick={(e) => {
          // scroll-padding would stop short of the top, so scroll there directly
          e.preventDefault();
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      >
        Luke Jimenez
      </a>
      <div className="site-nav__links">
        <a href="#about">About</a>
        <a href="#experience">Experience</a>
        <a href="#education">Education</a>
        <a href="#projects">Projects</a>
        <a href="#contact">Contact</a>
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
            I study Computer Science and Cognitive Science at the University
            of Chicago, a school that trains you to question the premise
            before you accept the assignment. That instinct is why I ended
            up in a robotics lab instead of just a research lab.
          </p>
          <p>
            At{" "}
            <a
              href="https://www.axlab.cs.uchicago.edu/"
              target="_blank"
              rel="noopener noreferrer"
            >
              AxLab
            </a>{" "}
            — run by Ken Nakagaki, an MIT Media Lab alum — I don't just
            publish papers, I build things people can touch: a 24-robot
            swarm that took Best Demo at UIST, a handheld drawing robot
            headed to CHI, a kinetic sculpture that ran the floor at the
            Museum of Science and Industry for five months, another that
            stood in front of 112,000 people at Ars Electronica. The work
            has to survive contact with actual humans in actual rooms,
            which is a different, harder bar than "it worked on my
            machine."
          </p>
          <p>
            I also know how to ship inside a company that isn't a lab. At
            Relativity, I rebuilt a content pipeline that cut a multi-week
            process to under a day, and owned the release end-to-end —
            rollout plan, health checks, feature flags, the whole
            unglamorous part nobody puts in a demo reel.
          </p>
          <p>
            Outside of that: I climb. I like the kind of problem where the
            solution is also physical — where your hands and your judgment
            are both on the line at once, which is probably why the lab
            work suits me.
          </p>
        </div>
        <img
          className="about__photo"
          src={`${import.meta.env.BASE_URL}assets/candid.jpeg`}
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
        <ul className="entry__bullets">
          <li>
            Replaced manual search-index rebuilds with live web retrieval
            (C#/.NET), cutting AI-assistant content refresh from weeks to
            under 24 hours — projected to save $100K/year in engineering
            time.
          </li>
          <li>
            Owned the production release end-to-end: rollout plan,
            automated health-check gating, global rollout behind
            LaunchDarkly feature flags.
          </li>
          <li>
            Built an LLM evaluation harness (automated graders + human
            rubrics) to drive model/prompt decisions; diagnosed defects
            using Grafana, Prometheus, and New Relic.
          </li>
        </ul>
      </div>

      <div className="entry">
        <div className="entry__header">
          <h3 className="entry__title">
            Undergraduate Researcher — AxLab (Actuated Experience Lab)
          </h3>
          <span className="entry__dates">Jun 2024 – Present</span>
        </div>
        <ul className="entry__bullets">
          <li>
            Building end-to-end systems for HCI research on tangible,
            actuated interfaces — user-facing apps, backend services, and
            real-time hardware control. (Specific projects live in
            Projects, below.)
          </li>
        </ul>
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
          <span className="entry__dates">Sept 2023 – Jun 2027</span>
        </div>
        <p className="entry__subtitle">
          B.S. Computer Science, B.A. Cognitive Science
        </p>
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
        <a href="mailto:lukejimenez@uchicago.edu">Email</a>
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
export default function App() {
  const [selectedProject, setSelectedProject] = useState(null);
  const homeScrollY = useRef(0);

  // Open a project at its top; return to where the homepage was left.
  // 'instant' overrides the smooth scrolling set in CSS.
  useLayoutEffect(() => {
    const top = selectedProject ? 0 : homeScrollY.current;
    window.scrollTo({ top, behavior: 'instant' });
  }, [selectedProject]);

  const openProject = (project) => {
    homeScrollY.current = window.scrollY;
    setSelectedProject(project);
  };

  return (
    <>
    <Nav />
    <div className="App">
      {!selectedProject ? (
        <>
          <Hero />
          <About />
          <Experience />
          <Education />
          <section id="projects" className="projects-section">
            <h2 className="section-title">Projects</h2>
            <ProjectGrid
              projects={projects}
              onCardClick={openProject}
            />
          </section>
          <Contact />
        </>
      ) : (
        <ProjectDetail
          project={selectedProject}
          onBack={() => setSelectedProject(null)}
        />
      )}
    </div>
    </>
  );
}