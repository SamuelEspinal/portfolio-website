import React, { useEffect, useRef, useState } from "react";
import "../styles/Introduction.css";

const Introduction = () => {
  const [isVisible, setIsVisible] = useState(false);
  const introRef = useRef(null);

  useEffect(() => {
    const refValue = introRef.current;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true); // Set to true when the section is visible
        }
      },
      {
        threshold: 0.8,
      },
    );

    if (refValue) {
      observer.observe(refValue);
    }

    return () => {
      if (refValue) {
        observer.unobserve(refValue);
      }
    };
  }, []);

  return (
    <section ref={introRef} className={`introduction ${isVisible ? "visible" : ""}`}>
      <div className={`intro-content ${isVisible ? "visible" : ""}`}>
        <h2>About Me</h2>
        <p>
          Hi there! My name is Samuel Espinal, and I am a passionate and enthusiastic software
          engineer with a strong drive for creating projects that express my interests. I have
          always loved creating things, from building with Legos, to creating large scale
          architectural builds in Minecraft. I attended Architecture school for two years before
          switching and getting my Bachelors in Computer Science.
        </p>
        <p>
          After switching programs I fell in love with coding. You had the ability to make anything
          you wanted, the only limit was your creativity. As I refine projects to the point im
          willing to share them, you'll see them end up here on my website. Hopefully looking
          through these projects will also inspire you to create and explore your interests!
        </p>
      </div>
    </section>
  );
};

export default Introduction;
