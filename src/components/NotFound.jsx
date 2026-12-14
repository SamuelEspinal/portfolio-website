import React from "react";
import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <section className="not-found">
      <p className="word-highlight">404</p>
      <h1>Page not found</h1>
      <p>This page may have moved. Explore the portfolio using the links below.</p>
      <div className="button-group">
        <Link className="cta-button" to="/">
          Back to home
        </Link>
        <Link className="cta-button" to="/projects/scorpion-chess">
          Explore Scorpion Chess
        </Link>
      </div>
    </section>
  );
}
