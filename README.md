# Pirate Boat Battle

A 3D browser game: start on a small island, then board your pirate ship and destroy the four colored enemy boats.

## How to run

Serve the folder over HTTP (required for ES modules):

```bash
cd pirate-boat-battle
python3 -m http.server 8080
```

Open **http://localhost:8080** in your browser.

## How to play

1. **Island** – You start on a small island with sand and two palm trees. Click the green **PLAY** button at the bottom to go to the ship arena.
2. **Ship arena** – You’re on a big pirate ship. Four boats (green, yellow, blue, red) move toward the center. Destroy all of them to win.
3. **Move the ship** – **WASD** moves your ship (the “control board”).
4. **Orbit camera** – **Drag** with the mouse to rotate the camera around the ship.
5. **Weapons** (hotbar at the bottom):
   - **Sword** – Click to slash in the direction you’re looking (aim with the camera).
   - **Rocket launcher** – Fires a rocket in the look direction; damages boats and your ship on impact.
   - **Bomb** – Throws a bomb; explodes after a short delay and damages everything in a radius.
6. **Death** – If you’re killed (by bomb, rocket, or sword), you respawn on your ship. If your **ship** is destroyed by a bomb or rocket, you respawn back on the island.

Built with **Three.js**.
