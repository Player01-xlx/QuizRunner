import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";

// Initialize save system on app start
import { initializeSaveSystem } from "./lib/saveSystem";

initializeSaveSystem();

createRoot(document.getElementById("root")!).render(<App />);
