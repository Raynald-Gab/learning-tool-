# Learning tools: Java and networking

Two courses and two games in one website. Open it here, also on a phone: https://raynald-gab.github.io/learning-tool-/

Or double-click `index.html`, the home page. Everything else is one click from there.

| Page | What it is |
|---|---|
| `java.html` | Java course: 39 lessons, with 79 exercises for VS Code |
| `packet-tracer/index.html` | Networking course: 34 lessons and 35 labs for Cisco Packet Tracer |
| `packet-tracer/game.html` | Network game: 16 levels and a free build mode |
| `packet-tracer/rack-3d.html`, `rack-2d.html` | Rack game: mount devices, plug in cables, and type real Cisco commands in the terminal. 19 jobs |

If you prefer a localhost link, type this in the project folder and open http://localhost:8000 :

    python -m http.server 8000

## Java exercises

1. In VS Code choose **File > Open Folder** and open this folder.
2. Open an exercise in `src`, replace the `TODO` parts, and click **Run** above `main`.

No Run button, or it does not work? Use the terminal: `.\run 1 2` runs lesson 1, exercise 2.

The exercises can use the Java that comes inside the VS Code Java extension. For your own projects,
install a full JDK (version 21 or newer) and restart VS Code:

    winget install EclipseAdoptium.Temurin.25.JDK

## What is in here

| Item | What it is |
|---|---|
| `src` | Your exercises. Edit these |
| `solutions` | Finished versions. Try first, look later |
| `progress.js` | Your scores, written when you run an exercise |
| `packet-tracer` | The networking course and the games. It has its own README |
| `_source` | What the Java site is built from. `node _source/build.mjs` rebuilds it, with the home page (`home.html`), and never overwrites your exercises |

To start one exercise over, delete its file in `src` and run that build command.

The 3D game uses [three.js](https://threejs.org) (MIT license).
