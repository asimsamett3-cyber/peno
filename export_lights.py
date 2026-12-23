"""Export projected light positions for the web animation."""
import json
import os
from pathlib import Path

os.environ.setdefault("SDL_VIDEODRIVER", "dummy")
os.environ.setdefault("SDL_AUDIODRIVER", "dummy")
os.environ.setdefault("PYGAME_HIDE_SUPPORT_PROMPT", "1")

import pygame
import kokina_bouquet as bouquet

pygame.init()
try:
    pygame.display.set_mode((1, 1))
    painter = bouquet.Painter(bouquet.WIDTH, bouquet.HEIGHT)
    scene = painter.scene
    x, y, z = scene.project(scene.bulb_place.astype("float32"))
    lights = [
        {
            "x": round(float(px / scene.width * painter.grid_size[0] / bouquet.WIDTH), 5),
            "y": round(float(py / scene.height * painter.grid_size[1] / bouquet.HEIGHT), 5),
            "phase": round(float(phase), 3),
        }
        for px, py, depth, phase in zip(x, y, z, scene.bulb_wave)
        if depth > 25
    ]
    Path("lights.json").write_text(json.dumps(lights, separators=(",", ":")), encoding="utf-8")
finally:
    pygame.quit()
