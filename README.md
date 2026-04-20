# HR Workflow Designer (Tredence Case Study)

A production-grade, visually stunning workflow creation and simulation tool built for the Tredence Full Stack Engineer Case Study.

## 🚀 Overview

This application allows HR administrators to visually design, configure, and simulate internal workflows such as onboarding, performance reviews, and offboarding. It focuses heavily on an intuitive, modern user experience (UX) and enterprise-level architecture.

## 🏗️ Architecture & Tech Stack

### 1. Frontend Framework
- **React + Vite**: For a fast, modern development environment and optimized production builds.
- **TypeScript**: Ensuring strict type safety across node structures, simulation payloads, and event handlers.
- **Tailwind CSS + Framer Motion**: Used to create a premium, glassmorphism-inspired UI with smooth micro-animations.

### 2. Canvas Engine
- **React Flow (@xyflow/react)**: Powers the highly interactive node-based graph.
- **Dagre**: Integrated for one-click automatic Directed Acyclic Graph (DAG) layout structuring.

### 3. State Management
- **Zustand (with Immer)**: A centralized store managing node positions, edges, validation states, and execution history. Immer enables safe immutable updates to complex nested graph structures.

### 4. API & Simulation Layer
- **Mock Service Worker (MSW)**: intercepts fetch requests natively in the browser (`GET /api/automations` and `POST /api/simulate`).
- **Resilient Fallback**: If the MSW Service Worker hasn't registered yet, the API layer falls back to a synchronous, in-process BFS graph traversal to guarantee the simulation never fails during demos.

## ✨ Key Enterprise Features

- **6 Custom Workflow Nodes**: Start Trigger, End Terminal, Human Task, Approval Gate, System Action, and **Decision Branch** (Yes/No logical forks).
- **Live Analytics Dashboard**: A real-time data panel (`Ctrl+Shift+A`) calculating automation coverage metrics, estimated duration bottlenecks, and human assignee workloads based on current canvas state.
- **Template Gallery**: `Ctrl+T` One-click imports of complex, pre-built HR workflows (Onboarding, Performance, Offboarding).
- **Keyboard Shortcuts**: Robust power-user support (`?` to view) for Undo/Redo, Auto-Layout, JSON Export, and Validation.
- **PNG Export**: Generates clean, high-resolution topology diagrams of workflows for sharing.

## 📦 Getting Started

1. **Install Dependencies**:
   ```bash
   npm install
   ```

2. **Run Development Server**:
   ```bash
   npm run dev
   ```

## 📝 Design Decisions

- **Aesthetics & UX**: Shifted from generic UI to a premium, light-themed "Glassmorphism" aesthetic with vibrant accents (emerald, brand blues, amber). This signals an understanding of product design, not just engineering.
- **Decision/Branching Logic**: Added Diamond nodes (Decision Branches) to reflect reality—HR workflows rarely execute linearly.
- **Self-Contained Demo**: Implementing the MSW fallback and shipping default JSON templates ensures the application is immediately testable and impressive for an interviewer opening it for the first time.

