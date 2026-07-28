#!/usr/bin/env node
/**
 * Builds a fully self-contained single-file version of the hub.
 *
 *   node build-standalone.js
 *
 * Inlines styles.css, app.js, the gategroup logo and the hero video into one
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

const logo = dataUri("assets/gategroup-logo.png", "image/png");
const video = dataUri("assets/hero-loop.mp4", "video/mp4");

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
  // Inline the assets.
  .replace(/assets\/gategroup-logo\.png/g, logo)
  .replace(/assets\/hero-loop\.mp4/g, video)
  // Mark the build so it is obvious which file you are looking at.
  .replace(
    "<title>EU Procurement AI Hub — gategroup</title>",
    "<title>EU Procurement AI Hub — gategroup (offline copy)</title>"
  );

const out = path.join(root, "EU-Procurement-AI-Hub.html");
fs.writeFileSync(out, html);

const mb = (fs.statSync(out).size / 1024 / 1024).toFixed(2);
console.log(`Wrote EU-Procurement-AI-Hub.html (${mb} MB) — fully self-contained.`);
