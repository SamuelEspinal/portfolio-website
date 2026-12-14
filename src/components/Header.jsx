import React from "react";
import SitePlayground from "./playground/SitePlayground";
import ReadingProgress from "./ReadingProgress";
import { Link } from "react-router-dom";
import "../styles/Header.css";

const Header = () => {
  return (
    <header className="header">
      <nav className="nav">
        <h1 className="logo">
          <Link to="/">Samuel Espinal</Link>
        </h1>
        <ul className="nav-links">
          <li>
            <Link to="/projects">Projects</Link>
          </li>
          <li>
            <Link to="/aboutMe">About</Link>
          </li>
          <li>
            <Link to="/contactMe">Contact</Link>
          </li>
        </ul>
      </nav>
      <SitePlayground />
      <ReadingProgress />
    </header>
  );
};

export default Header;
