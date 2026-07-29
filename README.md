# CMPNION Hotel Service Management Dashboard

A high-performance, real-time hotel service operations dashboard designed for room service coordinators, hotel attendants, and fintech override managers. Built using **React + TypeScript + Vite** and powered by **Tailwind CSS v4** and **TanStack Query (React Query)**.

---

## 🚀 Key Features

* **Real-time Overview & KPI Cards**: Track Active Guests, Pending Requests, Revenue Today, Completed Requests, Avg Order Value, and SLA Overdue.
* **15-Minute SLA Alerts**: Automated aging check flags orders in `New` status for over 15 minutes, showing a pulsing visual alert and a floating alert banner.
* **Analytical Visualizations**: Includes an Intraday Revenue Area Chart and a Service Breakdown Chart showing popularity of services.
* **Interactive Orders List**: Supporting multi-field search (ID, name, and room numbers like `"room 204"`), sorting options, and categories.
* **Dual Viewport Layout**: Fully responsive wide Desktop Table View and a custom mobile Card Grid Layout.
* **Slide-over Request Drawer**: Displays deep guest metadata, status actions, and a vertical audit timeline history log.
* **Manager PIN Override Flow**: Quantity > 1 for `"Extra Bed"` requests are held in `Pending Approval` and require the manager PIN **`1234`** to release or cancel.
* **Order Simulator & Sound Chimes**: Generates new random requests every 45 seconds, playing a pleasant audio chime (via Web Audio API) with slide-in toast notifications.
* **Developer Sandbox Menu**: Floating debug tools in the bottom-right corner for testing network errors, manual sync, and local storage resetting.

---

## 🛠️ Tech Stack & Setup

### Requirements
* [Bun](https://bun.sh/) (Runtime & package manager)

### Installation
```bash
# Clone the repository
git clone <repository-url>
cd dashboard-hotel

# Install dependencies
bun install
```

### Run Locally
```bash
# Start the Vite development server
bun run dev
```
Open `http://localhost:5173` in your browser.

### Run Tests
```bash
# Run unit and integration tests
bun run test
```

---

## 🏛️ Technical & Architectural Decisions

### 1. Component Structure & SOLID Principles
Components are organized into feature-scoped folders to separate concerns and prevent folder bloating:
* `src/components/common/`: Atomic, reusable UI tokens (`Card`, `Badge`, `Toast`, `CancelConfirmModal`).
* `src/components/dashboard/`: Operational metric cards, Recharts analytical widgets, and alert banners.
* `src/components/orders/`: Orders list presentation (Desktop Table vs. Mobile Grid) and filter/search toolbars.
* `src/components/layout/`: Global Shell components like the Header.
* `src/lib/`: Core business logic engines decoupled from the React lifecycle (Lifecycle State Machine, SLA calculations).

### 2. State Management Strategy
The application divides state into three distinct scopes:
* **Server/Async State (TanStack Query)**: Manages fetching, caching, and mutation state transitions. It automatically updates query caching and triggers optimistic-like invalidations.
* **URL/UI Router State (`useSearchParams`)**: Search queries, selected category filters, and active sorting options are synchronized with the browser URL. This ensures filters and searches survive page refreshes and can be shared easily.
* **Local State (`useState`)**: Retained for isolated UI transitions (e.g. opening details drawers, active modal open states, PIN inputs).

### 3. API & Data Persistency
* We implemented an asynchronous API abstraction layer (`src/services/api.ts`) that mimics latency (400ms - 800ms) for all transactions to demonstrate loading skeletons and status spinner feedbacks.
* Modified orders and audit log timelines are written to browser `LocalStorage`. This simulates a persistent database, so changes survive browser reloads.

### 4. Robust Loading & Error Handling
* **Loading State**: Displayed using tailormade skeleton card loaders when fetching orders initially. Spinning indicators and disabled states are integrated into all status updates, reset actions, and retry triggers.
* **Error State**: Toggling the *Simulate API Error* in the sandbox forces all future API calls to reject. The UI handles this by mounting a rose-tinted banner describing the error.
* **Manual Recovery**: Once the simulation is toggled OFF, the error state remains active until the user clicks the **"Retry Connection"** button, proving a clean operational recovery cycle.

---

## 📝 Assumptions Made

1. **Static Manager PIN**: For override testing, we assume the manager PIN is hardcoded to `1234` on the client side.
2. **Order Lifecycle Flow**: Order statuses progress in a strict sequential order: `New` ➔ `Acknowledged` ➔ `In Progress` ➔ `Completed`. Cancellation (`Cancelled`) is permitted from any non-terminal state.
3. **No Auth/Roles Scoping**: The application operates under a unified "Staff View" where role transitions are implicit (e.g., entering the PIN temporarily elevates privileges to approve beds).

---

## 🔮 What We Would Improve With More Time

1. **WebSocket / Server-Sent Events (SSE) Integration**: Replace client-side interval polling with a persistent TCP socket connection to receive live server broadcasts without polling overhead.
2. **List Virtualization**: Scale the dashboard to 10,000+ records by incorporating virtualization (`@tanstack/react-virtual`), rendering only visible table rows inside the DOM viewport.
3. **Server-Side Pagination & Searching**: Migrate filters, sorting, and text searching from client-side array processing to database queries.
4. **End-to-End Testing (Playwright)**: Write automated E2E browser flows to test the full lifecycle: creating simulated orders, reviewing details, typing invalid/valid manager PINs, and canceling via the custom modal.
