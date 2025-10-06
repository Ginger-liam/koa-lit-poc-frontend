import { Router } from "@vaadin/router";
import "./pages/home";
import "./pages/about";
import "./layout/header";
import "./styles/global.css";

const router = new Router(document.getElementById("app-root"));

router.setRoutes([
  { path: "/", component: "home-page" },
  { path: "/about", component: "about-page" },
]);
