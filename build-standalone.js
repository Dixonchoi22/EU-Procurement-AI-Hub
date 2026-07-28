#!/usr/bin/env node
/**
 * Builds a fully self-contained single-file version of the hub.
 *
 *   node build-standalone.js
 *
 * Inlines styles.css, app.js, the gategroup logo and the hero art into one
 * HTML file that runs offline from any folder, with no server and no assets.
 * Output: EU-Procurement-AI-Hub.html
 */
"use strict";

const fs = require("fs");
const path = require("path");

const root = __dirname;
const read = (p) => fs.readFileSync(path.join(root, p), "utf8");
const dataUri = (p, mime) =>
  `data:${mime};base64,${fs.readFileSync(path.join(root, p)).toString("base64")}`;

let html = read("index.html");
const css = read("styles.css");
const js = read("app.js");

html = html
  // Inline the stylesheet.
  .replace(
    '<link rel="stylesheet" href="styles.css" />',
    `<style>\n${css}\n</style>`
  )
  // Inline the script.
  .replace(
    '<script src="app.js"></script>',
    `<script>\n${js}\n</script>`
  )
  // The offline copy IS the download — drop the self-referencing button.
  .replace(/\s*<a class="download[\s\S]*?<\/a>/, "")
  // Mark the build so it is obvious which file you are looking at.
  .replace(
    "<title>EU Procurement AI Hub — gategroup</title>",
    "<title>EU Procurement AI Hub — gategroup (offline copy)</title>"
  );

// Inline the assets. Only the ones the page actually references are read, so
// swapping the hero between the still and the footage costs nothing here.
const assets = [
  ["assets/gategroup-logo.png", "image/png"],
  ["assets/hero.jpg", "image/jpeg"],
  ["assets/hero-loop.mp4", "video/mp4"],
];

for (const [rel, mime] of assets) {
  if (!html.includes(rel)) continue;
  html = html.split(rel).join(dataUri(rel, mime));
}

const out = path.join(root, "EU-Procurement-AI-Hub.html");
fs.writeFileSync(out, html);

const mb = (fs.statSync(out).size / 1024 / 1024).toFixed(2);
console.log(`Wrote EU-Procurement-AI-Hub.html (${mb} MB) — fully self-contained.`);
