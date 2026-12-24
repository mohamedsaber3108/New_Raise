import { createRoot } from "react-dom/client";
import "@fontsource-variable/alexandria";
import App from "./App.tsx";
import "./index.css";
import "./site.css";

createRoot(document.getElementById("root")!).render(<App />);
