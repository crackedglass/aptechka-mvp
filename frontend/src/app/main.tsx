import { createRoot } from "react-dom/client";
import "../shared/ui/kit.css";
import "./styles/styles.css";
import "./styles/react.css";
import TrackingApp from "../pages/tracking";

createRoot(document.getElementById("root")!).render(<TrackingApp />);

if (import.meta.env.PROD && "serviceWorker" in navigator) {
  const worker = new URL("./sw.js", document.baseURI);
  navigator.serviceWorker
    .register(worker, { updateViaCache: "none" })
    .catch((error) => {
      console.warn("Не удалось подготовить экран для запуска без сети.", error);
    });
}
