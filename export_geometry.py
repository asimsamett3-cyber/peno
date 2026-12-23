"""Build the WebGL point geometry from the original procedural bouquet.

The output contains positions, normals and material colors. No rendered image
is used by the web renderer. Run with numpy and pygame installed.
"""
import gzip
import json
import os
from pathlib import Path

os.environ.setdefault("SDL_VIDEODRIVER", "dummy")
os.environ.setdefault("SDL_AUDIODRIVER", "dummy")
os.environ.setdefault("PYGAME_HIDE_SUPPORT_PROMPT", "1")

import numpy as np
import kokina_bouquet as k


def main():
    scene = k.Scene(340, 604)
    b = scene.bouquet
    parts = []

    def add(place, normal, color, kind, alpha=1.0):
        shape = place.shape[:-1]
        p = np.asarray(place, np.float32).reshape(-1, 3)
        n = np.broadcast_to(np.asarray(normal, np.float32), (*shape, 3)).reshape(-1, 3)
        c = np.broadcast_to(np.asarray(color, np.float32), (*shape, 3)).reshape(-1, 3)
        m = np.broadcast_to(np.asarray(kind, np.uint8), shape).reshape(-1)
        a = np.broadcast_to(np.asarray(alpha, np.float32), shape).reshape(-1)
        parts.append((p.copy(), n.copy(), c.copy(), m.copy(), a.copy()))

    mesh = b.solid
    p = mesh.place + (k.TAIL_SWAY * mesh.along ** 1.3 * np.sin(k.TAIL_BEND - 3 * mesh.along))[:, None] * np.array([1, 0, 0.3], np.float32)
    add(p, mesh.normal, mesh.color, mesh.kind)
    del p
    base, local, normal, color = b.leaves
    add(base[:, None, None, :] + local, normal, color, k.LEAF_M)
    base, local, normal, color, alpha, edge, near = b.ice
    add(base + local, normal, color, k.ICE_M, alpha)

    # Sample the complete surface so berries remain solid during rotation.
    count = 380
    i = np.arange(count, dtype=np.float32)
    z = 1 - 2 * (i + 0.5) / count
    angle = i * np.pi * (3 - np.sqrt(5))
    r = np.sqrt(1 - z * z)
    normals = np.stack([r * np.cos(angle), r * np.sin(angle), z], axis=-1)
    cold, flash = scene._chill(b.berry_place)
    glow = 0.16 * b.berry_glint * (1 - cold) + k.THAW_LIGHT * flash
    for start in range(0, len(b.berry_place), 64):
        ids = np.arange(start, min(start + 64, len(b.berry_place)))
        owner = np.repeat(ids, count)
        n = np.tile(normals, (len(ids), 1))
        pos = b.berry_place[owner] + n * b.berry_radius[owner, None]
        view_n = n.copy()
        view_n[:, 2] = np.abs(view_n[:, 2])
        color = scene._berry_color(view_n, b.berry_out[owner], owner, glow[owner], cold[owner, None])
        kind = np.where(b.berry_snow[owner], k.SNOW_M, k.BERRY_M)
        add(pos, n, color, kind)

    p, n, c, m, a = (np.concatenate(items) for items in zip(*parts))
    del parts
    # Retain one surface sample per small voxel and material.
    q = np.rint(p / 0.85).astype(np.int64) + 2048
    key = (((q[:, 0] * 4096 + q[:, 1]) * 4096 + q[:, 2]) * 16 + m)
    _, keep = np.unique(key, return_index=True)
    p, n, c, m, a = p[keep], n[keep], c[keep], m[keep], a[keep]
    dtype = np.dtype([("p", "<i2", (3,)), ("pad", "<i2"), ("n", "i1", (3,)),
                      ("kind", "u1"), ("color", "u1", (3,)), ("alpha", "u1")])
    data = np.zeros(len(p), dtype=dtype)
    data["p"] = np.clip(np.rint(p * 32), -32767, 32767).astype("<i2")
    data["n"] = np.clip(np.rint(n * 127), -127, 127).astype("i1")
    data["kind"] = m
    data["color"] = np.clip(c / 1.3 * 255, 0, 255).astype("u1")
    data["alpha"] = np.clip(a * 255, 0, 255).astype("u1")
    Path("public").mkdir(exist_ok=True)
    with gzip.open("public/bouquet-geometry.bin.gz", "wb", compresslevel=9) as f:
        f.write(data.tobytes())
    lights = [{"p": [round(float(v), 3) for v in pos], "phase": round(float(wave), 4)}
              for pos, wave in zip(scene.bulb_place, scene.bulb_wave) if pos[2] > 25]
    stars = [{"p": [round(float(v), 3) for v in pos], "phase": round(float(wave), 4),
              "size": round(float(size), 3)}
             for pos, wave, size in zip(scene.sparkle_place, scene.sparkle_glow, scene.sparkle_size)]
    Path("scene-points.json").write_text(json.dumps({"lights": lights, "stars": stars}, separators=(",", ":")), encoding="utf-8")
    print(f"Exported {len(data):,} surface samples, {len(lights)} lights")


if __name__ == "__main__":
    main()
