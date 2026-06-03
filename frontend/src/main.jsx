import React from "react";
import ReactDOM from "react-dom/client";

window.React = React;
window.ReactDOM = ReactDOM;

requestAnimationFrame(() => {
  requestAnimationFrame(() => document.documentElement.classList.add("cm-ready"));
});

import("./data.js")
  .then(() => import("./orb.jsx"))
  .then(() => import("./ui.jsx"))
  .then(() => import("./tweaks-panel.jsx"))
  .then(() => import("./screens-home.jsx"))
  .then(() => import("./screens-intake.jsx"))
  .then(() => import("./screens-work.jsx"))
  .then(() => import("./screens-results.jsx"))
  .then(() => import("./screens-extras.jsx"))
  .then(() => import("./app.jsx"));
