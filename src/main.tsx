import "@fontsource-variable/inter";
import "./style.css";
import { createRoot, hydrateRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { schema } from "./data";
import App from "./App";
const root = document.getElementById("root")!,
  staticPage = root.hasChildNodes();
if (!staticPage) root.textContent = "Loading opportunities…";
fetch("/data/opportunities.json")
  .then((r) => r.json())
  .then((data) => {
    const app = (
      <BrowserRouter>
        <App rows={schema.parse(data)} />
      </BrowserRouter>
    );
    if (staticPage && !location.search) hydrateRoot(root, app);
    else createRoot(root).render(app);
  })
  .catch(() =>
    root.insertAdjacentHTML(
      "afterbegin",
      '<p role="alert">Could not load opportunities. Please refresh.</p>',
    ),
  );
