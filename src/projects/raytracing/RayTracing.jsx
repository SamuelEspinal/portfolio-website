import React, { useEffect, useRef, useState } from "react";
import ImageComparison from "../../components/ImageComparison";
import MathVariables, { equationVariables } from "./MathVariables";
import katex from "katex";
import "katex/dist/katex.min.css";
import { rayTracingMath } from "./rayTracingMath";
import { rayTracing as project, rayImageDimensions } from "./rayTracingContent";
import "../../styles/RayTracing.css";

function ProjectImage({ image, imageAlt, caption, priority = false, onOpen }) {
  if (!image) return null;
  return (
    <figure className="ray-figure">
      <button
        type="button"
        className="ray-image-button"
        onClick={() => onOpen({ image, imageAlt, caption })}
        aria-label={"Enlarge image. " + imageAlt}
      >
        <img
          src={image}
          {...rayImageDimensions.get(image)}
          alt={imageAlt || ""}
          loading={priority ? "eager" : "lazy"}
          decoding="async"
        />
      </button>
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}

function Paragraphs({ items = [] }) {
  return items.map((text, index) => (
    <p className="ray-prose" key={index}>
      {text}
    </p>
  ));
}

export default function RayTracing() {
  const [selectedImage, setSelectedImage] = useState(null);
  const dialogRef = useRef(null);
  const referencesRef = useRef(null);
  const [atReferences, setAtReferences] = useState(false);

  useEffect(() => {
    const updatePosition = () => {
      const bounds = referencesRef.current?.getBoundingClientRect();
      if (bounds) setAtReferences(bounds.top < window.innerHeight * 0.65);
    };
    updatePosition();
    window.addEventListener("scroll", updatePosition, { passive: true });
    window.addEventListener("resize", updatePosition);
    return () => {
      window.removeEventListener("scroll", updatePosition);
      window.removeEventListener("resize", updatePosition);
    };
  }, []);

  const jumpToReferences = () => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const top = atReferences
      ? 0
      : referencesRef.current.getBoundingClientRect().top +
        window.scrollY -
        window.innerHeight * 0.2;
    window.scrollTo({ top: Math.max(0, top), behavior: reducedMotion ? "instant" : "smooth" });
  };

  useEffect(() => {
    if (!selectedImage) return;
    const dialog = dialogRef.current;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    dialog.showModal();
    return () => {
      dialog.close();
      document.body.style.overflow = previousOverflow;
    };
  }, [selectedImage]);

  const closeImage = () => setSelectedImage(null);
  return (
    <article className="ray-project">
      <button type="button" className="scroll-button" onClick={jumpToReferences}>
        {atReferences ? "Back to Top" : "Jump to References"}
      </button>
      <header className="ray-header">
        <h1>{project.title}</h1>
        <nav className="project-section-links" aria-label="Ray Tracing sections">
          <a href="#overview">Overview</a>
          <a href="#deep-dive">Code walkthrough</a>
          <a href="#mesh-and-bvh">Optimization</a>
          <a href="#cuda">GPU rendering</a>
          <a href="#wet-pavement">Final render</a>
          <a href="#references">References</a>
        </nav>
      </header>
      <div className="ray-cover">
        <ProjectImage
          image={project.cover}
          imageAlt={project.coverAlt}
          onOpen={setSelectedImage}
          priority
        />
      </div>
      <section id="overview" className="ray-section">
        <h2>Overview</h2>
        <Paragraphs items={project.overview} />
      </section>
      {project.sections.map((section) => (
        <section key={section.id} id={section.id} className="ray-section">
          <h2>{section.title}</h2>
          <Paragraphs items={section.paragraphs} />
          {section.code && (
            <pre className="ray-code" tabIndex={0} aria-label={section.title + " code example"}>
              <code>{section.code}</code>
            </pre>
          )}
          <Paragraphs items={section.after} />
          {rayTracingMath[section.id]?.map((math, index) => (
            <div className="ray-math" key={index}>
              <div
                className="ray-equation"
                tabIndex={0}
                role="region"
                aria-label={section.title + " equation " + (index + 1)}
                dangerouslySetInnerHTML={{
                  __html: katex.renderToString(math.equation, {
                    displayMode: true,
                    throwOnError: true,
                    trust: false,
                    output: "htmlAndMathml",
                  }),
                }}
              />
              <p className="ray-prose">
                <MathVariables
                  text={math.explanation}
                  variables={equationVariables[section.id]?.[index]}
                />
              </p>
              {math.example && (
                <p className="ray-prose">
                  <MathVariables
                    text={math.example}
                    variables={equationVariables[section.id]?.[index]}
                  />
                </p>
              )}
            </div>
          ))}
          {section.id === "light-bounces" && (
            <p className="ray-prose ray-source">
              Related reading <a href="#ref-pbrt">Pharr, Jakob, and Humphreys (2016)</a>.
            </p>
          )}
          {section.id === "better-search" && (
            <p className="ray-prose ray-source">
              Related reading <a href="#ref-wald">Wald (2007)</a>.
            </p>
          )}
          {section.id === "cuda" && (
            <p className="ray-prose ray-source">
              Related reading <a href="#ref-aila">Aila and Laine (2009)</a>.
            </p>
          )}
          {["sampling", "direct-light", "city-lighting"].includes(section.id) &&
          section.images?.length === 2 ? (
            <ImageComparison
              images={section.images}
              dimensions={rayImageDimensions}
              label={section.title}
              onOpen={setSelectedImage}
            />
          ) : (
            section.images?.length > 0 && (
              <div className={section.images.length > 1 ? "ray-comparison" : "ray-gallery"}>
                {section.images.map((image) => (
                  <ProjectImage key={image.image} {...image} onOpen={setSelectedImage} />
                ))}
              </div>
            )
          )}
        </section>
      ))}
      <section className="ray-section" id="closing-statements">
        <h2>Closing Statements</h2>
        <p className="ray-prose">
          This project was an absolute blast and also at the same time one of the biggest headaches.
          I had not done that much math since college. This project took such a long time, with lots
          of grind sessions to get to the final product at the top of the page.
        </p>
        <p className="ray-prose">
          Thanks again to Sebastian Lague for inspiring me to try this out for myself. Give his
          videos linked below a watch! I also see had has a particle simulation video...
          interesting... If you read to this point props to you, and just know the headache and
          confusion you probably are feeling is most definitely 1% of how I felt working on this
          project. Check out my chess breakdown if you have not already and enjoy browsing the site
          and its features. As always, if you got questions or suggestions please reach out.{" "}
          <span className="word-highlight">-Samuel</span>
        </p>
      </section>
      <section className="ray-section ray-references" id="references" ref={referencesRef}>
        <h2>Research and References</h2>
        <ul>
          <li>
            <a href="https://arxiv.org/html/2305.07450v1" target="_blank" rel="noopener noreferrer">
              Accelerating Java Ray Tracing Applications on Heterogeneous Hardware ↗
            </a>
          </li>
          <li>
            <a
              href="https://dl.acm.org/doi/fullHtml/10.1145/3690063.3690068"
              target="_blank"
              rel="noopener noreferrer"
            >
              Implementation of ray tracing algorithms and their application to graphics rendering ↗
            </a>
          </li>
          <li>
            <a
              href="https://gowtham-maran.github.io/Final_Paper.pdf"
              target="_blank"
              rel="noopener noreferrer"
            >
              Literature Review — CUDA Accelerated Raytracing ↗
            </a>
          </li>
          <li id="ref-pbrt">
            <a
              href="https://pbr-book.org/3ed-2018/contents"
              target="_blank"
              rel="noopener noreferrer"
            >
              Pharr, M., Jakob, W., and Humphreys, G. (2016). Physically Based Rendering — From
              Theory to Implementation, 3rd edition ↗
            </a>
          </li>
          <li id="ref-wald">
            <a
              href="https://publications.sci.utah.edu/publications/wald07/fastbuild.pdf"
              target="_blank"
              rel="noopener noreferrer"
            >
              Wald, I. (2007). On Fast Construction of SAH-based Bounding Volume Hierarchies ↗
            </a>
          </li>
          <li id="ref-aila">
            <a
              href="https://www.nvidia.com/docs/IO/76976/HPG2009-Trace-Efficiency.pdf"
              target="_blank"
              rel="noopener noreferrer"
            >
              Aila, T., and Laine, S. (2009). Understanding the Efficiency of Ray Traversal on GPUs
              ↗
            </a>
          </li>
          <li>
            <a
              href="https://dl.acm.org/doi/10.1145/15886.15916"
              target="_blank"
              rel="noopener noreferrer"
            >
              Kay, T. L., and Kajiya, J. T. (1986). Ray Tracing Complex Scenes ↗
            </a>
          </li>
          <li>
            <a
              href="https://research.nvidia.com/publication/2012-06_understanding-efficiency-ray-traversal-gpus-kepler-and-fermi-addendum"
              target="_blank"
              rel="noopener noreferrer"
            >
              Aila, T., Laine, S., and Karras, T. (2012). Understanding the Efficiency of Ray
              Traversal on GPUs — Kepler and Fermi Addendum ↗
            </a>
          </li>
          <li>
            <a
              href="https://diglib.eg.org/items/239179cb-3ffb-4dc9-87c8-6fea655b8a1d"
              target="_blank"
              rel="noopener noreferrer"
            >
              Liktor, G., and Vaidyanathan, K. (2016). Bandwidth-Efficient BVH Layout for
              Incremental Hardware Traversal ↗
            </a>
          </li>
          <li>
            <a
              href="https://www.routledge.com/x/x/p/book/9781568814612"
              target="_blank"
              rel="noopener noreferrer"
            >
              Shirley, P., and Morley, R. K. (2003). Realistic Ray Tracing, 2nd edition ↗
            </a>
          </li>
        </ul>
        <h3>Sebastian Lague's Ray Tracing Series</h3>
        <ul>
          <li>
            <a
              href="https://www.youtube.com/watch?v=Qz0KTGYJtUk"
              target="_blank"
              rel="noopener noreferrer"
            >
              Ray Tracing ↗
            </a>
          </li>
          <li>
            <a
              href="https://www.youtube.com/watch?v=C1H4zIiCOaI"
              target="_blank"
              rel="noopener noreferrer"
            >
              More Ray Tracing ↗
            </a>
          </li>
          <li>
            <a
              href="https://www.youtube.com/watch?v=wA1KVZ1eOuA"
              target="_blank"
              rel="noopener noreferrer"
            >
              Ray-Tracing Glass ↗
            </a>
          </li>
        </ul>
      </section>
      <section className="ray-section ray-references" id="model-credit">
        <h2>Octane Model Credit</h2>
        <p className="ray-prose">
          The source model is{" "}
          <a
            href="https://sketchfab.com/3d-models/octane-rocket-league-car-9910f0a5d158425bbc7deb60c7a81f69"
            target="_blank"
            rel="noopener noreferrer"
          >
            Octane - Rocket League Car
          </a>{" "}
          by{" "}
          <a href="https://sketchfab.com/fairlight51" target="_blank" rel="noopener noreferrer">
            Jako
          </a>
          , listed under{" "}
          <a
            href="https://creativecommons.org/licenses/by/4.0/"
            target="_blank"
            rel="noopener noreferrer"
          >
            Creative Commons Attribution 4.0
          </a>
          . The glTF source came from{" "}
          <a
            href="https://github.com/manrajpannu/rl-dart/tree/main/public/models/octane"
            target="_blank"
            rel="noopener noreferrer"
          >
            the rl-dart repository
          </a>
          .
        </p>
        <p className="ray-prose">
          For this renderer, the geometry was simplified, scaled, rotated, and exported as five
          triangulated OBJ files. The room assigns its own surface materials.
        </p>
      </section>
      <dialog
        ref={dialogRef}
        className="ray-lightbox"
        aria-label="Enlarged project image"
        onCancel={(event) => {
          event.preventDefault();
          closeImage();
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) closeImage();
        }}
      >
        {selectedImage && (
          <>
            <button
              type="button"
              className="ray-lightbox-close"
              onClick={closeImage}
              aria-label="Close enlarged image"
              autoFocus
            >
              ×
            </button>
            <figure>
              <img src={selectedImage.image} alt={selectedImage.imageAlt} />
              {selectedImage.caption && <figcaption>{selectedImage.caption}</figcaption>}
            </figure>
          </>
        )}
      </dialog>
    </article>
  );
}
