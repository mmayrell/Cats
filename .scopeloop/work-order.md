# ScopeLoop Work Order

# Project Constitution
These are the project's non-negotiable rules. Follow them in everything you build — they override any conflicting habit or default.

### Foundation
Whiskerpedia is a simple public website designed to provide users with quick and easy access to facts about various cat breeds. The platform aims to serve as a comprehensive resource for cat enthusiasts, pet owners, and anyone interested in learning more about different feline breeds. By presenting information in a straightforward and engaging manner, Whiskerpedia seeks to foster a deeper appreciation for the diversity of cats.

The primary users of Whiskerpedia include potential cat adopters, current cat owners, and general animal lovers who wish to educate themselves about the characteristics, temperaments, and care requirements of different cat breeds. The website will cater to a wide audience, from casual browsers to dedicated cat aficionados, ensuring that the information is accessible and informative for all.

The single most important outcome Whiskerpedia must deliver is a user-friendly experience that allows visitors to effortlessly find and understand essential facts about cat breeds. This outcome will guide all design and content decisions, ensuring that the website remains focused on usability and clarity, ultimately enhancing the user's knowledge and appreciation of cats.

### Tech Stack & Architecture
## Tech Stack & Architecture

- **Primary Language(s) and Framework**: 
  - HTML5 for structure
  - CSS3 for styling
  - JavaScript (ES6+) for interactivity
  - Framework: React.js for building the user interface

- **Runtime/Version**: 
  - Node.js version 14.x or higher for development tools (e.g., npm)

- **Datastore**: 
  - No external datastore; all breed data must be included in a static JSON file within the project.

- **Hosting Target**: 
  - GitHub Pages for hosting the static site.

- **Key Libraries**: 
  - React Router for client-side routing
  - Axios for any potential data fetching (if needed in the future)
  - Styled Components for CSS-in-JS styling (optional, if using React)

- **Architectural Pattern**: 
  - Single Page Application (SPA) to ensure a smooth user experience without page reloads.
  - Monolithic structure as all components will reside within a single codebase.

- **Build Tool**: 
  - Use Create React App for bootstrapping the project and managing the build process.

### Conventions
## Conventions

- **Code Style**:
  - Follow the Airbnb JavaScript Style Guide for JavaScript code.
  - Use Prettier for consistent code formatting across HTML, CSS, and JavaScript files.
  - Indent with 2 spaces for all files.

- **Naming Conventions**:
  - Use camelCase for variable and function names (e.g., `getCatBreeds`).
  - Use PascalCase for React component names (e.g., `CatBreedCard`).
  - Use kebab-case for CSS class names (e.g., `cat-breed-card`).

- **Folder/Project Structure**:
  ```
  /whiskerpedia
  ├── /public
  │   └── index.html
  ├── /src
  │   ├── /components
  │   │   └── CatBreedCard.js
  │   ├── /data
  │   │   └── breeds.json
  │   ├── /styles
  │   │   └── App.css
  │   ├── App.js
  │   └── index.js
  ├── package.json
  └── README.md
  ```

- **Testing Expectations**:
  - Write unit tests for all components using Jest and React Testing Library.
  - Aim for at least 80% code coverage across the application.
  - Include tests for critical functionality, such as rendering components and handling user interactions.

- **Patterns to Prefer**:
  - Use functional components and React hooks for state management.
  - Favor composition over inheritance for component design.
  - Utilize context API for global state management if needed.

- **Patterns to Avoid**:
  - Avoid class components unless absolutely necessary.
  - Refrain from using inline styles; prefer CSS or styled components.
  - Do not use unnecessary complexity; keep components simple and focused on a single responsibility.

### Security & Data
- **Authentication/Authorization Model**:
  - Whiskerpedia does not require user accounts or authentication, as it is a static site with no backend services. All users can access the site without any login or authorization processes.

- **Secrets Handling**:
  - No sensitive information, such as API keys or database credentials, should be included in the codebase. If any secrets are required in the future, they must be stored in environment variables and managed through a secure method (e.g., `.env` files not included in version control).

- **Data Handling and Privacy Rules**:
  - Whiskerpedia does not collect any Personally Identifiable Information (PII) from users. The site is designed to provide information solely about cat breeds without tracking user interactions or storing any data.
  - Any breed data included in the static JSON file must be verified for accuracy and sourced from reputable references.

- **Data Retention**:
  - Since no user data is collected, there are no data retention policies applicable. All breed data should be maintained within the project and updated as necessary to ensure accuracy.

- **Compliance Constraints**:
  - Whiskerpedia must comply with relevant regulations regarding data privacy, such as GDPR, even though it does not collect PII. Clear disclaimers should be provided on the site indicating that no personal data is collected or stored.

- **Code Areas Requiring Human Review**:
  - Any changes to the handling of data, including the introduction of user tracking or data collection features, must undergo a thorough review process.
  - Modifications to the secrets management approach, especially if introducing external APIs or services that require authentication, must also be reviewed to assess security implications.
  - Code related to data fetching or storage, should it be introduced in the future, must be reviewed to ensure compliance with privacy and security standards.

---

Make Whiskerpedia installable and usable offline by caching the app shell and breed data. — Only pipeline in this project.

## Requirement details
These are the approved spec changes this work implements.

### Offline Support (PWA)
## Offline Support (PWA)

As a visitor, I want Whiskerpedia to work offline and be installable so I can browse breeds anywhere.

### Functional
- A web app manifest (name, icons, theme) makes the app installable.
- A service worker caches the app shell and the curated breed dataset for offline use.
- Previously viewed breed images are cached; an offline indicator shows when the network is unavailable.
- A clear update path so a new deploy refreshes the cached app.

### Acceptance criteria
- The app can be installed and launches from the home screen.
- With the network offline, the directory and previously visited breeds still load.
- A new deployment is picked up without a hard refresh (update prompt or auto-update).

## Instructions
Implement this change directly in the repository, following existing conventions and
patterns; add or update tests where appropriate. Then you MUST finish by writing
`.scopeloop/result.json` (and nothing else writes that file) with exactly this shape:

{
  "status": "completed" | "needs_input" | "blocked" | "no_changes",
  "summary": "<1-3 sentences on what you did or found>",
  "questions": ["<a specific, product-level question>"],
  "blocker": "<the technical error and what you tried>",
  "logTail": "<the last ~25 lines of the relevant error output>"
}

Rules:
- Do everything you can confidently do, and commit your work.
- If a genuine product/requirement ambiguity blocks you, set "needs_input" and ask
  specific questions a non-technical product owner could answer. Do NOT guess.
- If a technical problem you cannot resolve blocks you (build/test failure, missing
  dependency, etc.), set "blocked" with the error, what you tried, and "logTail".
- If you fully implemented it, set "completed". If nothing needed changing, "no_changes".
- "questions" only for needs_input; "blocker"/"logTail" only for blocked.
