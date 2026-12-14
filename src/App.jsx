import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import NotFound from "./components/NotFound";
import { FooterWave } from "./components/graphics/SectionWaves";
import Header from "./components/Header";
import Footer from "./components/Footer";
import Hero from "./components/Hero";
import FeaturedProjects from "./components/FeaturedProjects";
import Introduction from "./components/Introduction";
import AboutMe from "./components/AboutMe";
import ContactMe from "./components/ContactMe";

import ProjectsPage from "./components/ProjectsPage";
import RayTracing from "./projects/raytracing/RayTracing";
import ScorpionChess from "./projects/ScorpionChess";

import "./styles/global.css";

const Layout = () => {
  return (
    <div className="layout">
      <Header />
      <main className="main-content">
        <Routes>
          <Route
            path="/"
            element={
              <>
                <Hero />

                <FeaturedProjects />
                <Introduction />
              </>
            }
          />
          <Route path="/projects" element={<ProjectsPage />} />
          <Route path="/projects/scorpion-chess" element={<ScorpionChess />} />
          <Route path="/aboutMe" element={<AboutMe />} />
          <Route path="/contactMe" element={<ContactMe />} />
          <Route path="/projects/ray-tracing" element={<RayTracing />} />
          <Route path="/projects/rpg-game" element={<Navigate to="/projects" replace />} />
          <Route path="/projects/shakespeare-ai" element={<Navigate to="/projects" replace />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <FooterWave />
      <Footer />
    </div>
  );
};

function App() {
  return (
    <BrowserRouter>
      <Layout />
    </BrowserRouter>
  );
}

export default App;
