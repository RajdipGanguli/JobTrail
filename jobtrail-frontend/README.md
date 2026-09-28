# JobTrail Frontend

## Overview
JobTrail Frontend is a responsive single-page React application built with Vite and Tailwind CSS. It provides job seekers with a drag-and-drop Kanban pipeline to track job opportunities across distinct hiring stages (Wishlist, Applied, Assessment, Interview, Offer, Rejected), with real-time conversion metrics and global keyboard shortcuts.

## Architecture Summary
- **Component Architecture:** Modular React components for pipeline columns, application cards, modals, and landing views.
- **State Handling & Context:** Centralized session and authentication state managed via `AuthContext`, with synchronized local storage persistence.
- **API Integration:** Axios client instance with automatic JWT header attachment and response interception for handling expired tokens.
- **TrailBot Assistant UI:** Interactive career copilot drawer (`AiAssistant`) providing interview prep suggestions, email templates, and pipeline retrospectives.
- **Styling & Motion:** Utility-first styling via Tailwind CSS complemented by Framer Motion transitions and Lucide icons.

## Available Scripts

In the `jobtrail-frontend` directory, you can run:

- `npm run dev` – Starts the local Vite development server with HMR at `http://localhost:5173`.
- `npm run build` – Builds the production-ready static assets to the `dist/` folder.
- `npm run lint` – Runs ESLint across source files.
- `npm test` – Executes the test suite using Vitest and React Testing Library.
