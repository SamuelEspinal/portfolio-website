import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import '../styles/Hero.css';

const Hero = () => {
  const [hoveredIndex, setHoveredIndex] = useState(null);
  const HeaderName = "Hi, I'm Samuel Espinal";
  const renderAnimatedText = (text) =>
    text.split("").map((char, index) => (
      <span
        key={index}
        className={`animated-letters ${
          hoveredIndex === index ? "hovered" : hoveredIndex !== null && Math.abs(hoveredIndex - index) === 1 ? "nearby" : ""
        }`}
        onMouseEnter={() => setHoveredIndex(index)}
        onMouseLeave={() => setHoveredIndex(null)}
      >
        {char === " " ? "\u00A0" : char} {/* Handle spaces */}
      </span>
    ));

  return (
    <section className="hero">
      <div className="hero-content">
        <h1>{renderAnimatedText(HeaderName)}</h1>
        <p>Software Developer | Creator | Innovator</p>
        <div className="button-group">
          <Link to="/projects" className="cta-button">View My Projects</Link>
          <a
            href="https://github.com/SamuelEspinal/portfolio-website"
            className="cta-button"
            target="_blank"
            rel="noopener noreferrer"
          >
            View Site Source Code
          </a>
        </div>
      </div>
      <div className="hero-separator" aria-hidden="true">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1440 320" preserveAspectRatio="none">
                    <path
                      fill="#1a1a1d"
                      d="M0,64L48,85.3C96,107,192,149,288,149.3C384,149,480,107,576,106.7C672,107,768,149,864,170.7C960,192,1056,192,1152,160C1248,128,1344,64,1392,32L1440,0L1440,320L1392,320C1344,320,1248,320,1152,320C1056,320,960,320,864,320C768,320,672,320,576,320C480,320,384,320,288,320C192,320,96,320,48,320L0,320Z"
                    ></path>
                  </svg>
                </div>
    </section>
  );
};

export default Hero;
