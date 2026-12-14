import React from "react";
import { Link } from "react-router-dom";
import { rayTracing } from "../projects/raytracing/rayTracingContent";
import scorpionArtwork from "../rsc/scorpionChess.png";
import "../styles/FeaturedProjects.css";

const featuredProjects = [
  {
    slug: "scorpion-chess",
    title: "Scorpion Chess",
    description:
      "My love for chess sparked this project built fully in java. Check out how it works and challenge it on Lichess too!",
    image: scorpionArtwork,
    href: "/projects/scorpion-chess",
    playHref: "https://lichess.org/?user=ScorpionChessBOT#friend",
  },
  {
    slug: "ray-tracing",
    title: rayTracing.title,
    description: rayTracing.summary || "Details coming soon.",
    image: rayTracing.cover,
    href: "/projects/ray-tracing",
  },
];

export default function FeaturedProjects() {
  return (
    <section className="featured-projects" aria-labelledby="featured-heading">
      <header className="featured-heading">
        <div>
          <h2 id="featured-heading">Featured Projects</h2>
        </div>
        <Link className="featured-all" to="/projects">
          All projects <span aria-hidden="true">↗</span>
        </Link>
      </header>
      <div className="featured-collection">
        {featuredProjects.map((project, index) => (
          <article
            className="featured-project"
            key={project.slug}
            aria-labelledby={project.slug + "-featured-title"}
          >
            <Link
              className={
                "featured-artwork" +
                (project.slug === "ray-tracing" ? " featured-artwork-render" : "")
              }
              to={project.href}
              aria-label={"Explore " + project.title}
            >
              {project.image ? (
                <img src={project.image} alt="" loading="lazy" width="400" height="400" />
              ) : (
                <div className="project-art-placeholder" aria-hidden="true">
                  {project.title}
                </div>
              )}
            </Link>
            <div className="featured-details">
              <h3 id={project.slug + "-featured-title"}>{project.title}</h3>
              <p className="featured-description">{project.description}</p>
              <div className="featured-actions">
                <Link className="cta-button" to={project.href}>
                  Explore the project <span aria-hidden="true">→</span>
                </Link>
                {project.playHref && (
                  <a href={project.playHref} target="_blank" rel="noopener noreferrer">
                    Challenge the bot <span aria-hidden="true">↗</span>
                  </a>
                )}
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
