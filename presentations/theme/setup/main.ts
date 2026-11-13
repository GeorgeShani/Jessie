import { defineAppSetup } from "@slidev/types";
import favicon from "../assets/favicon.png?url";

// The browser tab shows Jessie, not the Slidev logo.
export default defineAppSetup(() => {
  let link = document.querySelector<HTMLLinkElement>("link[rel~='icon']");
  if (!link) {
    link = document.createElement("link");
    link.rel = "icon";
    document.head.appendChild(link);
  }
  link.type = "image/png";
  link.href = favicon;
});
