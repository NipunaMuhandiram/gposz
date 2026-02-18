# Frontend Application (resources/js)

This directory contains the source code for the frontend application, built with React and Inertia.js.

## Directory Structure

### Components `resources/js/components`
Reusable UI components used throughout the application. These follow a component-driven development approach.

### Pages `resources/js/pages`
Inertia.js pages that correspond to routes in the application. Each file here typically represents a full page view.

### Layouts `resources/js/layouts`
Layout components that wrap pages to provide a consistent structure (e.g., headers, footers, sidebars).

### Hooks `resources/js/hooks`
Custom React hooks for encapsulating stateful logic and side effects.

### Lib `resources/js/lib`
Utility functions and libraries used across the frontend.

### Types `resources/js/types`
TypeScript type definitions and interfaces for type safety.

### App Entry Point
- `app.tsx`: The main entry point for the client-side application.
- `ssr.tsx`: The entry point for server-side rendering (SSR).
