import "./style.css";
import { EventApp } from "./ui/app";

const root = document.getElementById("app");
if (!root) {
  throw new Error("Root element #app not found");
}

new EventApp(root);
