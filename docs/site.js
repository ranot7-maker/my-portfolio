"use strict";

const siteHelp = document.querySelector(".site-help");
const helpButton = siteHelp.querySelector("button");
const helpText = document.getElementById(helpButton.getAttribute("aria-controls"));
let helpPinned = false;

function showHelp(visible) {
  helpText.hidden = !visible;
  helpButton.setAttribute("aria-expanded", String(visible));
}

function closeHelp() {
  helpPinned = false;
  showHelp(false);
}

siteHelp.addEventListener("pointerenter", event => {
  if (event.pointerType === "mouse") showHelp(true);
});
siteHelp.addEventListener("pointerleave", event => {
  if (event.pointerType === "mouse" && !helpPinned && !helpButton.matches(":focus-visible")) {
    showHelp(false);
  }
});
helpButton.addEventListener("focus", () => {
  if (helpButton.matches(":focus-visible")) showHelp(true);
});
helpButton.addEventListener("blur", () => {
  if (!helpPinned && !siteHelp.matches(":hover")) showHelp(false);
});
helpButton.addEventListener("click", () => {
  helpPinned = !helpPinned;
  showHelp(helpPinned);
});
document.addEventListener("pointerdown", event => {
  if (!siteHelp.contains(event.target)) closeHelp();
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && !helpText.hidden) closeHelp();
});
