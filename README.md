# Samuel Espinal's portfolio

React portfolio built with Vite. Requires Node.js 22.12 or newer.

## Local development

Run npm ci and npm start, then open the local URL printed by Vite (normally http://127.0.0.1:3000). If a previous Create React App server is still running, stop that terminal and restart with npm start.

Run npm test for the test suite. Run npm run build for the production output in build. Run npm run preview to inspect that output at http://127.0.0.1:4173.

## Structure

Page components live in src/components and src/projects. Styles live in src/styles. Vite's HTML entry is index.html at the repository root. JSX files use the .jsx extension.

Scorpion Chess is the only listed project. Removed project URLs redirect to /projects. Unknown URLs display a missing-page screen.

## Contact form

EmailJS sends messages directly from the browser. Its service ID, template ID, and public key are configured in src/components/ContactMe.jsx. Keep them associated with the same EmailJS account. Gmail authorization is managed in the EmailJS dashboard. Tests mock delivery and never send email.

## Deployment

The live domain is hosted on Netlify. netlify.toml declares npm run build, the build publish directory, and Node 22. public/_redirects provides the client-side route fallback and is copied into build.

The GitHub repository is SamuelEspinal/portfolio-website. Its existing production branch is master. The Netlify account, connected repository, production branch, and automatic deployment settings still require authenticated verification. Do not assume that pushing an editing branch publishes production.

Before deployment, run npm ci, npm test, npm run build, and npm audit. Check mobile and desktop pages with npm run preview.

## Formatting

Run npm run format to format components, styles, and configuration. Run npm run format:check to check formatting without changing files.

Project prose and equations keep their manually wrapped strings. Decorative wave markup lives in src/components/graphics, and the biography divider mask lives in public/graphics.
