# ⚡️ Linear-Style Project Workspace

A high-performance, full-stack project management dashboard inspired by modern agile workflows. Built with **React**, **Node.js**, and **SQLite**, this application features a seamless drag-and-drop interface, optimistic UI updates, and real-time database synchronization.

![UI Preview](https://via.placeholder.com/1000x500.png?text=Replace+this+link+with+your+actual+UI+screenshot)

##  Technical Highlights

* **Optimistic UI Updates:** Drag-and-drop interactions update the frontend instantly while silently synchronizing with the SQLite backend, ensuring a zero-latency feel for the user.
* **Complex State Management:** Handles multidirectional data flows, including reordering logic, column context switching, and inline editing without forced page reloads.
* **Modern Dark-Mode Interface:** Custom-configured Tailwind CSS v4 design system utilizing polished, low-contrast neutral tones, custom SVG iconography, and dynamic state styling (e.g., automated strike-throughs for completed tasks).
* **Robust REST API:** A fully integrated Express backend handling complete CRUD operations natively wrapped in asynchronous error-handling blocks.

##  Tech Stack

**Frontend:**
* React 18 (via Vite)
* Tailwind CSS v4
* `@hello-pangea/dnd` (Drag and Drop Engine)
* Lucide React (Iconography)

**Backend:**
* Node.js & Express.js
* SQLite3 (Relational Database)
* CORS Middleware

##  Getting Started Locally

To get a local copy up and running, follow these simple steps.

### 1. Clone the repository
\`\`\`bash
git clone https://github.com/YOUR_USERNAME/linear-clone.git
cd linear-clone
\`\`\`

### 2. Setup the Backend
The backend utilizes SQLite, so no complex database installation is required. It automatically generates the database file on its first run.
\`\`\`bash
cd backend
npm install
npm run dev
\`\`\`
*The server will start securely on `http://localhost:5001`.*

### 3. Setup the Frontend
Open a new terminal window/tab:
\`\`\`bash
cd frontend
npm install
npm run dev
\`\`\`
*The Vite development server will launch on `http://localhost:5173`.*

##  API Reference

The Node.js backend exposes the following RESTful endpoints:

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/tasks` | Retrieves all tasks sorted by priority and order. |
| `POST` | `/api/tasks` | Creates a new task and assigns structural database limits. |
| `PUT` | `/api/tasks/:id` | Updates an individual task's details (title, description, etc.). |
| `PUT` | `/api/tasks/reorder` | Bulk updates sort indexes during drag-and-drop events. |
| `DELETE` | `/api/tasks/:id` | Purges a specific task from the database. |
| `DELETE` | `/api/tasks/clear/done` | Wipes all tasks currently residing in the "Done" column. |

##  Future Roadmap

* **User Authentication:** Implementing JWT-based auth to allow multiple users to maintain private, isolated workspaces.
* **PostgreSQL Migration:** Transitioning from SQLite to PostgreSQL via Prisma ORM for scalable cloud deployment.
* **Sub-tasks & Labels:** Expanding the database schema to support relational nested tasks and customizable color-coded tags.

---
*Designed and engineered by [Shahar Yar](https://github.com/Shahryar-dev).*