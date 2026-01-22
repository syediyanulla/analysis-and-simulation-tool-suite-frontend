# Analysis and Simulation Tool Suite – Frontend

## Overview

This repository contains the **frontend application** for the **Analysis and Simulation Tool Suite**, a modern SaaS-style web interface for embedded code quality analysis and real-time simulation.

The frontend is built using **React + TypeScript** and provides:

* Project upload portal
* Code coverage & static analysis dashboards
* Interactive fixing studio (IDE-like)
* Real-time MCU simulation lab

---

## Tech Stack

* **React (TypeScript)** – SPA architecture
* **Vite** – Fast development & build tooling
* **Tailwind CSS** – Design system
* **Framer Motion** – UI animations
* **TanStack React Query** – Server state management
* **Recharts** – Charts & telemetry
* **Lucide React** – Icons

---

## Project Structure

```
frontend/
│── src/
│   ├── pages/
│   │   ├── LandingPage.tsx
│   │   ├── Dashboard.tsx
│   │   ├── FixingStudio.tsx
│   │   └── SimulationLab.tsx
│   ├── components/
│   ├── hooks/
│   ├── services/
│   ├── App.tsx
│   └── main.tsx
│
├── public/
├── index.html
├── tailwind.config.js
├── vite.config.ts
└── package.json
```

---

## Application Flow

```
Landing Page → Dashboard → Fixing Studio → Simulation Lab
```

* All navigation is driven by `analysisId`
* Backend integration is done via REST APIs

---

## Environment Configuration

Create a `.env` file in the root directory:

```
VITE_API_BASE_URL=http://localhost:5000
```

---

## Installation & Setup

### Prerequisites

* Node.js ≥ 18
* npm or yarn

### Steps

```bash
# Clone the repository
git clone https://github.com/<your-username>/analysis-and-simulation-tool-suite-frontend.git

cd analysis-and-simulation-tool-suite-frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

The application will be available at:

```
http://localhost:5173
```

---

## Build for Production

```bash
npm run build
```

---

## Backend Dependency

This frontend **requires the backend server** to be running.

Backend Repository:

```
analysis-and-simulation-tool-suite-backend
```

---

## Best Practices

* Always start backend before frontend
* Fix high-severity issues first in Fixing Studio
* Re-run analysis before proceeding to Simulation Lab

---

## License

MIT License

---

## Author

Developed as part of an embedded systems quality engineering project.
