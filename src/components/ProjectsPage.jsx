import React from "react";
import { Link } from "react-router-dom";
import { rayTracing } from "../projects/raytracing/rayTracingContent";
import scorpionChessImage from "../rsc/scorpionChess.png";
import "../styles/ProjectsPage.css";

const ProjectsPage = () => (
  <div className="projects-page">
    <h1>My Projects</h1>
    <div className="projects-grid">
      <Link
        to="/projects/scorpion-chess"
        className="projectPage-card"
        aria-labelledby="scorpion-chess-title"
        aria-describedby="scorpion-chess-description"
      >
        <img className="card-image" src={scorpionChessImage} alt="" />
        <div className="card-content">
          <h2 id="scorpion-chess-title">Scorpion Chess</h2>
          <p id="scorpion-chess-description">
            A chess game with a smart bot you can play against. Built with Java.
          </p>
          <span className="card-action">
            Explore project <span aria-hidden="true">→</span>
          </span>
        </div>
      </Link>
      <Link
        to="/projects/ray-tracing"
        className="projectPage-card"
        aria-labelledby="ray-tracing-title"
      >
        <img className="card-image" src={rayTracing.cover} alt="" loading="lazy" />
        <div className="card-content">
          <h2 id="ray-tracing-title">Ray Tracing</h2>
          <p>{rayTracing.summary}</p>
          <span className="card-action">
            Explore project <span aria-hidden="true">→</span>
          </span>
        </div>
      </Link>
    </div>
  </div>
);

export default ProjectsPage;
