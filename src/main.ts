import { Router } from "@vaadin/router";
import "./pages/home";
import "./pages/about";

const router = new Router(document.getElementById("app-root"));

router.setRoutes([
  { path: "/", component: "home-page" },
  { path: "/about", component: "about-page" },
]);
