# Packet Tracer course and games

- `index.html`: 34 lessons and 35 labs. Double-click it, or open http://localhost:8000/packet-tracer/
- `game.html`: the network game, 16 levels and a free build mode.
- `rack-2d.html` and `rack-3d.html`: the rack game, 19 jobs in a server room. You mount devices, plug in cables, and set everything up in a terminal with real Cisco commands. Both versions have the same jobs and share your progress.

Labs are built in Cisco Packet Tracer. Your progress is saved in the browser.

## The terminal of the rack game

- Press **Terminal**, or click the light blue console port of a router or switch. For a PC or server, open its command prompt.
- `?` shows what you can type, Tab completes a word, and the arrow up key brings back the last command. Short forms such as `conf t` work too.
- **Commands** shows the most useful commands for the place where you are.
- Settings are lost when the power goes off, until you type `write memory`.

It knows the commands that the course teaches, not every command of a real device. A real command that is missing says so.

## Changing something

| File in `_source` | What it holds |
|---|---|
| `lessons/*.md` | The course |
| `levels.js` | The levels of the network game |
| `rack-jobs.js` | The jobs of the rack game and its list of commands |
| `rack-cli.js` | The commands of the terminal |
| `rack-os.js` | The settings of the devices, VLANs and spanning tree |
| `rack.js` | Devices, ports, cables and goals |
| `engine.js` | How a message travels through a network. Both games use it |

Then run these from the project folder. The first one builds the pages, the others test them:

    node packet-tracer/_source/build.mjs
    node packet-tracer/_source/verify.mjs
    node packet-tracer/_source/verify-game.mjs
    node packet-tracer/_source/verify-rack.mjs

`verify.mjs` and `verify-rack.mjs` look up every command in the help files of Cisco Packet Tracer 9.0.1, so it must be installed for these two.

The 3D version uses three.js r170 (MIT license), kept in `_source/vendor`.
