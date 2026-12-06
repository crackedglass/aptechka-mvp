import { createRoot } from "react-dom/client";
import "../shared/ui/kit.css";
import "./styles/styles.css";
import "./styles/react.css";
import TrackingApp from "../pages/tracking";

createRoot(document.getElementById("root")!).render(<TrackingApp />);
