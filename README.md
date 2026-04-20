# HR Workflow Designer — Tredence Case Study

A production-grade, fast, and visually polished workflow creation and simulation tool built for the **Tredence Full Stack Engineer Case Study**. 

This application allows HR administrators to visually design, configure, and simulate internal workflows such as onboarding, performance reviews, and offboarding. It was built focusing on scalability, clean state management, and an exceptional user experience.

---

## 🏗️ Architecture

The application is built using a modern React stack, emphasizing separation of concerns, strict typing, and modular component design.

### Tech Stack
* **Frontend Framework:** React 18 with Vite for lightning-fast HMR and optimized builds.
* **Typing:** TypeScript for robust, predictable interfaces (especially for graph node execution payloads).
* **Styling:** Tailwind CSS & Framer Motion for a "Glassmorphism" SaaS aesthetic, featuring smooth, non-intrusive micro-animations.

### Core Architecture Layers
1. **Canvas Engine (`@xyflow/react`)**: Handles the complex DOM interactions, panning, zooming, and strict edge-routing of the mathematical graph.
2. **State Management (`Zustand` + `Immer`)**: Selected over Redux/Context for its boilerplate-free ability to mutate nested, complex graph objects immutably. Zustand maintains the "Single Source of Truth" for nodes, edges, validation errors, and simulation history.
3. **Dynamic Forms (`PropertyPanel`)**: A controlled, reactive configuration layer that automatically inspects the currently selected node type and dynamically renders the appropriate metadata fields.
4. **Mock API Layer (`MSW` + Native Fetch Fallback)**: Uses Mock Service Worker to natively intercept `/api/automations` and `/api/simulate`. 
    * *Resilience Mechanism:* If MSW fails to register quickly (a common issue in local dev), the fetch wrapper seamlessly falls back to an **in-process BFS traversal simulator**, ensuring the app always runs flawlessly during demos.

---

## 🚀 How to Run

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Run Development Server**
   ```bash
   npm run dev
   ```

3. **Open Application**
   Navigate to [http://localhost:5173](http://localhost:5173) in your browser.
   To see the power of the application immediately, click the **Templates** button (or press `Ctrl+T`) and select "Employee Onboarding".

---

## 📝 Design Decisions & Assumptions

### Design Choices
1. **Glassmorphism & Premium UI:** Rather than a generic wireframe UI, I implemented a high-end, polished interface. For a Full Stack Engineer at Tredence taking AI capabilities to end users, the frontend needs to instil enterprise trust immediately.
2. **Decision Nodes (Over-delivery):** Standard workflows are rarely linear. I introduced a 6th node type—the **Decision Branch** (Diamond). It parses conditional logic (Yes/No branches), which drastically increases the tool's realism.
3. **BFS Simulation Traversal:** The simulation engine processes the DAG (Directed Acyclic Graph) using Breadth-First Search. This structurally validates missing connections and mimics parallel execution of tasks (e.g., parallel HR and IT steps in onboarding).

### Assumptions Made
1. **Valid Workflow Constraints:** I assumed a valid workflow MUST have exactly one `Start Node` and at least one `End Node`. The validation engine enforces this before allowing a simulation.
2. **Simulation Completeness:** For the scope of the mock, I assumed "auto-approved" steps immediately succeed, and human tasks execute optimally without requiring wait-states or manual overrides in the UI.

---

## ✅ What I Completed (Deliverables + Bonus)

All core application requirements were met, plus **all optional bonus features**:

* Drag-and-drop React Flow canvas with custom nodes.
* Dynamic, real-time node configuration property panel.
* Simulated API endpoints with MSW (`GET /automations`, `POST /simulate`).
* Execution Sandbox panel providing a visual, simulated timeline.
* **Bonus 1:** Export / Import JSON workflows.
* **Bonus 2:** Robust Undo / Redo engine (`Ctrl+Z`, `Ctrl+Y`).
* **Bonus 3:** One-click Dagre Auto-Layout (`Ctrl+Shift+L`).
* **Bonus 4:** Live Validation errors mapped visually onto individual nodes.
* **Over-delivery 1:** A live **Analytics Dashboard** (`Ctrl+Shift+A`) calculating automation coverage and assignee workloads dynamically.
* **Over-delivery 2:** A curated **Template Gallery** containing fully loaded, realistic HR JSON templates.
* **Over-delivery 3:** Canvas Export to high-res PNG (`Ctrl+Shift+E`).

---

## 🔮 What I Would Add With More Time

If I had more time to expand this into a production-ready product for Tredence clients, I would focus on the backend and multiplayer elements:

1. **Backend Persistence (Node.js / FastAPI):**
   * Replace MSW with a proper backend holding a PostgreSQL database using Prisma/EF Core to save JSON graph geometries securely.
2. **Real-time Collaboration (CRDTs):**
   * Integrate WebSockets (via Yjs or Socket.io) to allow multiple HR admins to drag and drop nodes on the same canvas concurrently, Google Docs style.
3. **Advanced Workflow Engine Execution:**
   * Step away from my synchronous BFS simulation and integrate a true BPMN engine (like Camunda) or LangGraph (if agentic tasks are required) to handle long-running, multi-day workflow pauses.
4. **End-to-End Testing:**
   * Setup a Cypress or Playwright test suite to automate drag-and-drop testing and ensure node connectivity rules are strictly enforced through CI pipelines.
