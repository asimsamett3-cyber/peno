from __future__ import annotations

import math
import os
from pathlib import Path

import numpy as np
import pygame


WIDTH, HEIGHT = 1080, 1920
BACKGROUND = (0, 0, 0)
SEED = 12
VIEW_WIDTH = 1.0

THAW_LIGHT = 1.1

FRAME_WIDTH = 386.0
CAMERA_CENTER = (0.0, 408.0)
CAMERA_DISTANCE = 1100.0
SWAY, TAIL_SWAY = 3.0, 7.0
SWAY_BEND, TAIL_BEND = 3.556, 1.142  # buketin ve kurdele uçlarının eğilme açısı (radyan)
DENSITY = 1.25

CHAR_SIZE = 6.75
LINE_HEIGHT = 0.90
BOLD = True
CELL_SAMPLES = (3, 5)
CELL_FILL = 0.60
BRIGHTNESS = 1.38
SHARPNESS = 0.70
GLOW_TINT = 0.22
EDGE_CONTRAST, EDGE_SHARE = 0.09, 0.32
EDGE_FILL = 0.35
EDGE_LIGHT = 1.10
DARKEST_LETTER = 0.030
FONT_NAMES = "consolas,jetbrainsmono,couriernew,dejavusansmono,menlo,monospace"

DOME_CENTER = (0.0, 345.0, 0.0)
DOME_SIZE = (122.0, 126.0, 118.0)
CLUSTERS, CLUSTER_BERRIES, CLUSTER_RADIUS = 50, 15, 15.0
BERRY_RADIUS = (7.0, 8.5)
LEAF_LENGTH, LEAF_WIDTH = (30.0, 43.0), 0.40
COLLAR_LEAVES, FILL_LEAVES = 9, 290
SPRIGS, SPRIG_LEAVES, SPRIG_LENGTH = 22, 11, (62.0, 96.0)
KNOT = 528.0
STEMS, STEM_RADIUS, STEM_END = 24, 1.9, (606.0, 622.0)

ORANGES = ((-0.78, 0.04, 0.62), (0.46, -0.54, 0.70), (0.26, 0.20, 0.94))
CONES = ((-0.27, 0.12, 0.95), (0.80, -0.02, 0.60))
GIFTS = ((-0.40, -0.52, 0.75),)
ORNAMENT_RISE, ORNAMENT_GAP = 21.0, 32.0
ORANGE_RADIUS, ORANGE_SEGMENTS = 23.0, 10
CONE_RADIUS, CONE_HEIGHT, CONE_SCALES = 21.0, 34.0, 40
GIFT_SIZE = 12.5
ORANGE_PULP, ORANGE_DEEP, ORANGE_PITH, ORANGE_RIND = (255, 158, 26), (214, 92, 6), (255, 226, 160), (236, 116, 10)
CONE_DARK, CONE_BODY, CONE_TIP = (26, 14, 12), (112, 76, 56), (226, 230, 240)
GIFT_DARK, GIFT_BODY = (128, 78, 10), (246, 186, 52)

PAPER_RADIUS, PAPER_HEIGHT, PAPER_PLEAT = (13.0, 108.0), 112.0, 7.0
PAPER_SHEETS = (
    (0.84, 1.20, 19, 0.4, (104, 122, 150), (206, 220, 238)),
    (1.00, 0.98, 23, 1.7, (92, 56, 34), (206, 148, 98)),
)
PAPER_CREASE = (246, 206, 160)
BOW_DEPTH = 24.0
BOW_RINGS = ((1, 60.0, -6.0, 15.5), (-1, 60.0, -6.0, 15.5), (1, 42.0, -25.0, 12.0), (-1, 42.0, -25.0, 12.0))
BOW_TAILS = (
    (((4, 4), (18, 22), (16, 42), (34, 62), (36, 80)), 8.5),
    (((-4, 4), (-20, 20), (-18, 40), (-38, 58), (-40, 76)), 8.5),
)
RIBBON_DARK, RIBBON_BODY, RIBBON_SHINE = (64, 2, 14), (176, 12, 34), (255, 128, 132)

CRYSTALS, CRYSTAL_RADIUS = 36, (10.0, 19.0)
CRYSTAL_LENGTH, CRYSTAL_FRONT = (100.0, 226.0), 0.80
CRYSTAL_LEAN, CRYSTAL_RING = (24.0, 54.0), (34.0, 74.0)
CRYSTAL_ALPHA, CRYSTAL_EDGE, REFRACTION = 0.34, 0.60, 15.0

GROUND, MOUND, MOUND_RADIUS, DRIFTS = 606.0, 17.0, 95.0, 3.6
GROUND_LIGHT, GROUND_REACH, GROUND_DEPTH = 0.98, 270.0, -620.0
FALLEN = ((-96, 92), (-74, 118), (84, 122), (112, 88), (22, 146), (-30, 160), (140, 20), (60, 172))
SNOW_COVER, TRIM_SNOW, CAP_SHARE, CAP_SIZE = 0.92, 0.12, 0.85, (0.80, 0.98)

LIGHT = (0.0825, -0.62, 0.56)
BACK_LIGHT = (0.70, -0.42, -0.30)
AMBIENT, DIFFUSE = 0.26, 0.86
CONTACT_SHADOW, CONTACT_REACH = 0.72, 5.0
BERRY_DARK, BERRY_BODY, BERRY_WARM = (48, 0, 8), (226, 6, 20), (255, 48, 34)
BERRY_TIP, BERRY_SHINE = (40, 6, 8), (255, 226, 226)
LEAF_DARK, LEAF_BODY, LEAF_PALE = (6, 32, 24), (18, 82, 50), (112, 164, 118)
STEM_COLOR = (70, 84, 56)
ICE_DEEP, ICE_BODY, ICE_EDGE = (52, 108, 176), (128, 190, 236), (226, 244, 255)
FROST, SNOW_SHADE, SNOW = (196, 222, 250), (84, 122, 190), (222, 236, 255)
RIM, WARM_WHITE, EMBER = (150, 196, 255), (240, 246, 255), (255, 72, 52)

BULBS, BULB_TURNS, BULB_SHIFT = 96, 4.5, 0.6364  # ışık dalgasının spiral üzerindeki yeri
BULB_LIGHT, BULB_SIZE = 3.0, (1.3, 7.0)
BULB_COLOR = (255, 166, 64)
SPARKLES, SPARKLE_LIGHT, SPARKLE_SIZE = 46, 2.3, (6.0, 16.0)
SPARKLE_WIDTH = 0.62
FLAKES, FLAKE_SIZE, FLAKE_LIGHT = 620, (0.5, 1.5), 1.35
CRYSTAL_FLAKES, CRYSTAL_FLAKE_SIZE, CRYSTAL_FLAKE_LIGHT = 64, (3.4, 12.5), 1.35

GLOW_LEVEL = 0.861
BLOOM_SCALE = 4
BLOOM_RADII = (2, 6, 18)
BLOOM_GAINS = (0.22, 0.20, 0.22)
BLOOM_THRESHOLD = 0.48
BLOOM_CEILING = 1.1
BLOOM_TINT = (0.92, 0.88, 1.0)

NONE_M, GROUND_M, BERRY_M, LEAF_M, STEM_M, ORANGE_M, CONE_M, GIFT_M, PAPER_M, RIBBON_M, SNOW_M, ICE_M, SPARK_M = range(13)
WORDS = {
    BERRY_M: "kokina",
    LEAF_M: "ruscusleaf",
    STEM_M: "stem",
    GROUND_M: "snowfall",
    ORANGE_M: "orange",
    CONE_M: "pinecone",
    GIFT_M: "gift",
    PAPER_M: "winterbouquet",
    RIBBON_M: "happynewyear",
    SNOW_M: "snow",
    ICE_M: "frozen",
    SPARK_M: "*+\u00b7",
}
EDGE_CHARS = "/\\|_-=()[]<>^v~'`\",.:;+*LJTYV7rjilcoxzbdpq"
LUMA = np.array([0.30, 0.59, 0.11], np.float32)
TAU = 2 * math.pi


def tone(color) -> np.ndarray:
    return np.array(color, np.float32) / 255.0


def smoothstep(low, high, value):
    t = np.clip((value - low) / (high - low), 0.0, 1.0)
    return t * t * (3.0 - 2.0 * t)


def mix(first, second, amount) -> np.ndarray:
    amount = np.asarray(amount, np.float32)
    return first + (second - first) * amount[..., None]


def unit(vector) -> np.ndarray:
    vector = np.asarray(vector, np.float32)
    return vector / np.maximum(np.linalg.norm(vector, axis=-1, keepdims=True), 1e-6)


def spline(points, t: np.ndarray) -> np.ndarray:
    points = np.asarray(points, np.float32)
    padded = np.concatenate([2 * points[:1] - points[1:2], points, 2 * points[-1:] - points[-2:-1]])
    place = np.clip(t, 0.0, 1.0) * (len(points) - 1)
    index = np.minimum(place.astype(np.int64), len(points) - 2)
    f = (place - index).astype(np.float32)[..., None]
    a, b, c, d = (padded[index + k] for k in range(4))
    return 0.5 * (2 * b + (c - a) * f + (2 * a - 5 * b + 4 * c - d) * f ** 2 + (3 * b - a - 3 * c + d) * f ** 3)


def even_directions(count: int, low: float) -> np.ndarray:
    rise = 1 - (np.arange(count) + 0.5) / count * (1 - low)
    angle = np.arange(count) * math.pi * (3 - math.sqrt(5))
    flat = np.sqrt(1 - rise ** 2)
    return np.stack([flat * np.sin(angle), -rise, flat * np.cos(angle)], -1).astype(np.float32)


def box_blur(image: np.ndarray, radius: int, axis: int) -> np.ndarray:
    pad = [(0, 0)] * image.ndim
    pad[axis] = (radius + 1, radius)
    total = np.cumsum(np.pad(image, pad), axis=axis, dtype=np.float32)
    size, width = image.shape[axis], 2 * radius + 1
    high = np.take(total, np.arange(width, width + size), axis=axis)
    return ((high - np.take(total, np.arange(size), axis=axis)) / width).astype(np.float32)


def soft_blur(image: np.ndarray, radius: int) -> np.ndarray:
    for _ in range(3):
        image = box_blur(box_blur(image, radius, 0), radius, 1)
    return image


def grid_normals(place: np.ndarray) -> np.ndarray:
    return unit(np.cross(np.gradient(place, axis=0), np.gradient(place, axis=1)))


def bumps(place: np.ndarray) -> np.ndarray:
    x, y, z = place[..., 0], place[..., 1], place[..., 2]
    return 0.5 * (np.sin(0.31 * x + 1.7 * np.sin(0.23 * y)) + np.sin(0.37 * z + 0.29 * y))


def ground_rise(x, z):
    drift = np.sin(0.021 * x + 0.9 * np.sin(0.013 * z)) + 0.7 * np.sin(0.034 * z + 0.012 * x + 1.3) + 0.35 * np.sin(0.071 * x - 0.052 * z)
    return DRIFTS * drift + MOUND * np.exp(-(x * x + z * z) / MOUND_RADIUS ** 2)


class Mesh:
    def __init__(self):
        self.parts = []

    def add(self, place, normal, color, gloss, kind: int, along) -> None:
        shape = place.shape[:-1]
        size = int(np.prod(shape))
        wide = [np.broadcast_to(np.asarray(value, np.float32), (*shape, 3)).reshape(-1, 3) for value in (place, normal, color)]
        thin = [np.broadcast_to(np.asarray(value, np.float32), shape).ravel() for value in (gloss, along)]
        self.parts.append((*wide, *thin, np.full(size, kind, np.uint8)))

    def seal(self) -> None:
        (self.place, self.normal, self.color, self.gloss, self.along, self.kind) = (
            np.concatenate(part) for part in zip(*self.parts))
        self.parts = []


class Bouquet:
    def __init__(self, k: float):
        self.k = k
        self.rng = np.random.default_rng(SEED)
        self.center, self.size = np.array(DOME_CENTER, np.float32), np.array(DOME_SIZE, np.float32)
        self.berries, self.twigs, self.leaf_specs = [], [], []
        self._clusters()
        self._sprigs()
        self.leaves = self._leaves()
        self.solid = Mesh()
        self._stems()
        for number, way in enumerate(ORANGES):
            self._orange(way, 0.7 * number)
        for way in CONES:
            self._cone(way)
        for way in GIFTS:
            self._gift(way)
        self._paper()
        self._bow()
        self._tails()
        self.solid.seal()
        self._fallen()
        self._caps()
        self.ice = self._crystals()
        self.berry_place = np.array([spec[0] for spec in self.berries], np.float32)
        self.berry_out = unit(np.array([spec[1] for spec in self.berries]))
        self.berry_radius = np.array([spec[2] for spec in self.berries], np.float32)
        self.berry_shade = np.array([spec[3] for spec in self.berries], np.float32)
        self.berry_glint = (0.5 + 0.5 * np.sin(self.rng.uniform(0, TAU, len(self.berries)))) ** 4
        self.berry_snow = np.arange(len(self.berries)) >= self.snow_from
        self.berry_warm = self.rng.random(len(self.berries)).astype(np.float32)

    def _surface(self, way: np.ndarray, depth: float = 0.0) -> np.ndarray:
        return self.center + way * (self.size - depth)

    def _clear(self, ways: np.ndarray, gap: float) -> np.ndarray:
        taken = unit(np.array(ORANGES + CONES + GIFTS, np.float32))
        return ways[np.arccos(np.clip(ways @ taken.T, -1, 1)).min(axis=1) > gap / self.size[0]]

    def _frame(self, way, upright: float):
        way = unit(way)
        face = unit(way + np.array([0, -upright, 0.75], np.float32))
        side = unit(np.cross((0.0, 1.0, 0.0), face))
        return self._surface(way, -ORNAMENT_RISE), face, side, np.cross(face, side)

    def _ornament(self, place, normal, color, gloss, kind) -> None:
        self.solid.add(place, normal, color, gloss, kind, 0.0)

    def _orange(self, way, spin: float) -> None:
        middle, face, side, other = self._frame(way, 0.10)
        rings = math.ceil(ORANGE_RADIUS * self.k * DENSITY)
        rho, a = np.meshgrid(np.linspace(0, 1, rings, dtype=np.float32), np.linspace(0, TAU, math.ceil(TAU * rings), endpoint=False, dtype=np.float32), indexing="ij")
        bend = 1.4 * rho ** 2 * np.sin(2 * a + spin) + 0.7 * rho ** 2 * np.sin(5 * a)
        flat = np.cos(a)[..., None] * side + np.sin(a)[..., None] * other
        size = ORANGE_RADIUS * (1 + 0.022 * np.sin(3 * a + spin))
        place = middle + flat * (rho * size)[..., None] + bend[..., None] * face
        cell = (a + spin) * ORANGE_SEGMENTS / TAU
        gap = np.abs(cell - np.round(cell)) * TAU / ORANGE_SEGMENTS * rho * ORANGE_RADIUS
        fiber = 0.5 + 0.5 * np.sin(a * 61 + 3 * np.sin(rho * 9 + np.floor(cell) * 2.1)) * np.sin(rho * 14 + 4 * np.sin(a * 13))
        color = mix(tone(ORANGE_DEEP), tone(ORANGE_PULP), np.clip(0.50 + 0.45 * fiber - 0.35 * smoothstep(0.35, 0.0, rho), 0, 1))
        pith = np.exp(-(gap / 0.75) ** 2) * smoothstep(0.05, 0.16, rho) + smoothstep(0.83, 0.87, rho) + 0.9 * smoothstep(0.13, 0.08, rho)
        color = mix(color, tone(ORANGE_PITH), np.clip(pith, 0, 1) * 0.92)
        color = mix(color, tone(ORANGE_RIND), smoothstep(0.91, 0.945, rho))
        color = mix(color, tone(CONE_DARK), 0.8 * smoothstep(0.055, 0.03, rho))
        normal = unit(face + 0.30 * np.sin(cell * TAU)[..., None] * np.cross(face, flat) * (rho < 0.85)[..., None] + 0.9 * smoothstep(0.90, 1.0, rho)[..., None] * flat)
        self._ornament(place, normal, color * 0.86, 0.22, ORANGE_M)
        u, a = np.meshgrid(np.linspace(0, 1, math.ceil(5 * self.k * DENSITY), dtype=np.float32), a[0], indexing="ij")
        flat = np.cos(a)[..., None] * side + np.sin(a)[..., None] * other
        size = ORANGE_RADIUS * (1 + 0.022 * np.sin(3 * a + spin))
        bend = 1.4 * np.sin(2 * a + spin) + 0.7 * np.sin(5 * a) - 4.0 * u
        self._ornament(middle + flat * size[..., None] + bend[..., None] * face, flat, np.broadcast_to(tone(ORANGE_RIND) * 0.85, flat.shape), 0.4, ORANGE_M)

    def _cone(self, way) -> None:
        middle, face, side, other = self._frame(way, 0.55)
        axis = face
        rows, columns = math.ceil(15 * self.k * DENSITY), math.ceil(15 * self.k * DENSITY)
        u, v = np.meshgrid(np.linspace(0, 1, rows, dtype=np.float32), np.linspace(-1, 1, columns, dtype=np.float32), indexing="ij")
        for number in range(CONE_SCALES):
            t = (number + 0.5) / CONE_SCALES
            angle = number * math.pi * (3 - math.sqrt(5))
            out = math.cos(angle) * side + math.sin(angle) * other
            rise = 0.10 + 1.25 * t ** 1.3
            aim = out * math.cos(rise) + axis * math.sin(rise)
            across = np.cross(axis, out)
            lift = np.cross(aim, across) * -1.0
            lift = lift if lift @ axis > 0 else -lift
            base = middle + axis * CONE_HEIGHT * (t - 0.42) + out * CONE_RADIUS * 0.45 * (1 - t) ** 0.7
            length, wide = CONE_RADIUS * (0.74 - 0.42 * t), CONE_RADIUS * (0.42 - 0.22 * t)
            shape = np.sqrt(np.clip(1 - np.clip((u - 0.62) / 0.38, 0, 1) ** 2, 0, 1)) * (0.45 + 0.55 * smoothstep(0, 0.6, u))
            swell = 0.16 * length * (1 - v ** 2) * u + 0.20 * length * u ** 3
            place = base + (u * length)[..., None] * aim + (v * shape * wide)[..., None] * across + swell[..., None] * lift
            normal = unit(lift + 0.75 * v[..., None] * across + 0.55 * smoothstep(0.7, 1.0, u)[..., None] * aim)
            rim = np.clip(smoothstep(0.74, 0.95, u) + 0.35 * smoothstep(0.80, 1.0, np.abs(v)) * u, 0, 1)
            color = mix(tone(CONE_DARK), tone(CONE_BODY), smoothstep(0.15, 0.75, u))
            color = mix(color, tone(CONE_TIP), 0.88 * rim) * (0.72 + 0.28 * t)
            self._ornament(place, normal, color, 0.30, CONE_M)

    def _gift(self, way) -> None:
        middle, face, side, other = self._frame(way, 0.50)
        turn = 0.55
        axes = (side * math.cos(turn) + face * math.sin(turn), face * math.cos(turn) - side * math.sin(turn), other)
        steps = math.ceil(2 * GIFT_SIZE * self.k * DENSITY) + 2
        u, v = np.meshgrid(np.linspace(-1, 1, steps, dtype=np.float32), np.linspace(-1, 1, steps, dtype=np.float32), indexing="ij")
        for axis in range(3):
            for sign in (-1, 1):
                normal, first, second = sign * axes[axis], axes[(axis + 1) % 3], axes[(axis + 2) % 3]
                place = middle + GIFT_SIZE * (normal + u[..., None] * first + v[..., None] * second)
                foil = bumps(place * 1.7) + 0.5 * np.sin(u * 17 + 3 * np.sin(v * 9))
                color = mix(tone(GIFT_DARK), tone(GIFT_BODY), np.clip(0.72 + 0.30 * foil, 0, 1))
                color = mix(color, tone(WARM_WHITE), 0.45 * smoothstep(0.90, 0.97, np.maximum(np.abs(u), np.abs(v))))
                band = np.minimum(np.abs(u), np.abs(v)) < 0.17
                color = np.where(band[..., None], tone(RIBBON_BODY) * 1.25, color)
                tilt = unit(normal + 0.20 * foil[..., None] * first + 0.15 * np.cos(9 * v)[..., None] * second)
                self._ornament(place, tilt, color, 0.9, GIFT_M)
        s = np.linspace(0, TAU, math.ceil(40 * self.k), dtype=np.float32)
        top = middle - axes[2] * GIFT_SIZE if axes[2][1] > 0 else middle + axes[2] * GIFT_SIZE
        for sign in (-1, 1):
            line = top + (sign * 7.5 * (1 - np.cos(s)) * 0.5)[:, None] * axes[0] + (3.4 * np.sin(s) - 3.2 * (1 - np.cos(s)) * 0.5)[:, None] * np.array([0, 1, 0]) + 1.5 * face
            self._tube(line.astype(np.float32), 1.5, tone(RIBBON_BODY) * 1.3, RIBBON_M, 0.6)

    def _clusters(self) -> None:
        rng = self.rng
        ways = unit(even_directions(CLUSTERS, -0.36) + rng.normal(0, 0.045, (CLUSTERS, 3)))
        for way in self._clear(ways, ORNAMENT_GAP):
            middle = self._surface(way, rng.uniform(0, 10))
            self.twigs.append(middle)
            spin = rng.uniform(0, TAU)
            for spot in even_directions(CLUSTER_BERRIES, -1.0):
                c, s = math.cos(spin), math.sin(spin)
                spot = np.array([c * spot[0] - s * spot[2], spot[1], s * spot[0] + c * spot[2]], np.float32)
                if spot @ way < -0.55:
                    continue
                radius = rng.uniform(*BERRY_RADIUS)
                place = middle + spot * CLUSTER_RADIUS * rng.uniform(0.92, 1.08)
                self.berries.append((place, spot + 0.6 * way, radius, 0.62 + 0.38 * float(smoothstep(-0.5, 0.6, spot @ way))))
            side = unit(np.cross(way, (0.31, 0.2, 0.93)))
            other = np.cross(way, side)
            for number in range(COLLAR_LEAVES):
                angle = TAU * (number + rng.uniform(-0.3, 0.3)) / COLLAR_LEAVES
                out = math.cos(angle) * side + math.sin(angle) * other
                rise = rng.uniform(0.12, 0.80)
                self.leaf_specs.append((middle - way * 5 + out * 9, unit(out * math.cos(rise) + way * math.sin(rise)), way, rng.uniform(*LEAF_LENGTH), 0.86))
        for way in self._clear(unit(even_directions(FILL_LEAVES, -0.82) + rng.normal(0, 0.06, (FILL_LEAVES, 3))), 0.75 * ORNAMENT_GAP):
            lean = unit(way + rng.normal(0, 0.42, 3))
            self.leaf_specs.append((self._surface(way, 30), lean, way, rng.uniform(*LEAF_LENGTH), 0.62))

    def _sprigs(self) -> None:
        rng = self.rng
        for number in range(SPRIGS):
            angle = TAU * (number + rng.uniform(-0.25, 0.25)) / SPRIGS
            rise = (0.05, 0.50, 0.95, 1.30)[number % 4] + rng.uniform(-0.12, 0.12)
            way = unit((math.cos(rise) * math.sin(angle), -math.sin(rise), math.cos(rise) * math.cos(angle)))
            length = rng.uniform(*SPRIG_LENGTH)
            start = self._surface(way, 34)
            bend = unit(way + np.array([0, -0.55, 0]))
            t = np.linspace(0, 1, SPRIG_LEAVES + 1)[:, None]
            line = start + way * length * t + (bend - way) * length * 0.5 * t ** 2
            self.twigs.append(start)
            self.twigs.append((start, line[-1]))
            for i in range(2, SPRIG_LEAVES + 1):
                along = unit(line[i] - line[i - 1])
                side = unit(np.cross(along, (math.sin(2.4 * i), 0.4, math.cos(2.4 * i))))
                last = i == SPRIG_LEAVES
                aim = along if last else unit(along * 0.75 + side * (1 if i % 2 else -1))
                self.leaf_specs.append((line[i], aim, unit(way + 0.5 * np.array([0, 0, 1])), rng.uniform(*LEAF_LENGTH) * (0.95 - 0.25 * i / SPRIG_LEAVES), 1.0))
            for i in (5, 7):
                place = line[i] + unit(rng.normal(0, 1, 3)) * 5
                self.berries.append((place.astype(np.float32), way, rng.uniform(5.0, 6.2), 1.0))

    def _leaves(self):
        rng, count = self.rng, len(self.leaf_specs)
        base, aim, out = (np.array([spec[i] for spec in self.leaf_specs], np.float32) for i in range(3))
        length, light = (np.array([spec[i] for spec in self.leaf_specs], np.float32)[:, None, None] for i in (3, 4))
        rows, columns = (math.ceil(size * self.k * DENSITY) + 3 for size in (LEAF_LENGTH[1], LEAF_LENGTH[1] * LEAF_WIDTH))
        u, v = np.meshgrid(np.linspace(0, 1, rows, dtype=np.float32), np.linspace(-1, 1, columns, dtype=np.float32), indexing="ij")
        side = unit(np.cross(aim, out) + rng.normal(0, 0.28, (count, 3)))
        face = unit(np.cross(side, aim))
        wide = (u ** 0.62 * (1 - u) ** 0.95 * 2.05 + 0.02 * (1 - u))[None] * length * LEAF_WIDTH * 0.5
        curl = rng.uniform(-0.10, 0.24, count).astype(np.float32)[:, None, None]
        along = u[None] * length
        across = v[None] * wide
        lift = 0.34 * np.abs(across) - curl * length * u[None] ** 2
        local = along[..., None] * aim[:, None, None] + across[..., None] * side[:, None, None] + lift[..., None] * face[:, None, None]
        slope = 2 * curl * u[None]
        normal = unit(face[:, None, None] - (0.34 * np.sign(v))[None, ..., None] * side[:, None, None] + slope[..., None] * aim[:, None, None])
        vein = np.exp(-(v / 0.10) ** 2) + 0.28 * np.maximum(0, np.cos(v * 13)) ** 3 * (np.abs(v) > 0.15)
        edge = smoothstep(0.80, 0.98, np.abs(v)) + smoothstep(0.90, 1.0, u)
        tint = rng.uniform(0.0, 1.0, count).astype(np.float32)[:, None, None]
        color = mix(tone(LEAF_DARK), tone(LEAF_BODY), np.clip(0.45 + 0.45 * u[None] + 0.35 * (tint - 0.5), 0, 1))
        color = mix(color, tone(LEAF_PALE), np.clip(0.42 * vein + 0.50 * edge, 0, 0.8)[None] * (0.7 + 0.5 * tint)) * light[..., None]
        rng.random(count)  # rastgele sayı sırası korunur; sonraki ayrıntılar değişmesin
        return base, local.astype(np.float32), normal.astype(np.float32), color.astype(np.float32)

    def _tube(self, line: np.ndarray, radius, color, kind: int, gloss: float = 0.15) -> None:
        tangent = unit(np.gradient(line, axis=0))
        side = unit(np.cross(tangent, (0.02, 0.1, 1.0)))
        other = np.cross(tangent, side)
        angle = np.linspace(0, TAU, max(6, math.ceil(TAU * float(np.max(radius)) * self.k * DENSITY)), endpoint=False, dtype=np.float32)
        normal = np.cos(angle)[None, :, None] * side[:, None] + np.sin(angle)[None, :, None] * other[:, None]
        radius = np.broadcast_to(np.asarray(radius, np.float32), (len(line),))
        self.solid.add(line[:, None] + normal * radius[:, None, None], normal, color, gloss, kind, 0.0)

    def _stems(self) -> None:
        rng = self.rng
        rng.random(len(self.twigs))  # rastgele sayı sırası korunur; sap biçimleri değişmesin
        for number, twig in enumerate(self.twigs):
            if isinstance(twig, tuple):
                begin, end = (np.asarray(p, np.float32) for p in twig)
                t = np.linspace(0, 1, math.ceil(math.dist(begin, end) * self.k * DENSITY), dtype=np.float32)[:, None]
                line = begin + (end - begin) * t
                self._tube(line, 0.75, tone(STEM_COLOR) * 0.8, STEM_M)
                continue
            angle = number * 2.4
            t = np.linspace(0, 1, math.ceil(320 * self.k), dtype=np.float32)
            waist = (6 * math.sin(angle), KNOT, 6 * math.cos(angle))
            line = spline((waist, twig * np.array([0.42, 1, 0.42]) * 0.5 + np.array(waist) * 0.5, twig), t)
            self._tube(line, 1.2, tone(STEM_COLOR) * 0.75, STEM_M)
        for number in range(STEMS):
            angle, far = number * 2.4, math.sqrt((number + 0.5) / STEMS)
            t = np.linspace(0, 1, math.ceil(150 * self.k), dtype=np.float32)
            top = np.array([9 * far * math.sin(angle), KNOT - 12, 9 * far * math.cos(angle)])
            end = np.array([34 * far * math.sin(angle + 0.5), rng.uniform(*STEM_END), 30 * far * math.cos(angle + 0.5)])
            line = spline((top, (top + end) / 2 + (0, 0, 0), end), t)
            knots = sum(np.exp(-((t - place) / 0.02) ** 2) for place in rng.uniform(0.3, 0.9, 2))
            color = mix(tone(STEM_COLOR) * rng.uniform(0.8, 1.25), tone((190, 178, 120)), smoothstep(0.975, 1.0, t))[:, None]
            self._tube(line, STEM_RADIUS * (1 + 0.35 * knots), color, STEM_M)
            rng.random()

    def _ribbon(self, spine: np.ndarray, side: np.ndarray, width: np.ndarray, along: np.ndarray, pleat: float) -> None:
        columns = math.ceil(2 * float(width.max()) * self.k * DENSITY) + 3
        v = np.linspace(-1, 1, columns, dtype=np.float32)
        place = spine[:, None] + side[:, None] * (width[:, None] * v)[..., None]
        forward = np.array([0, 0, 1.0], np.float32)
        fold = np.sin(v * 7.5 + 1.3 * np.sin(3 * along)[:, None]) * pleat
        place = place + (fold * 1.6)[..., None] * forward
        normal = grid_normals(place)
        edge = smoothstep(0.86, 0.97, np.abs(v))
        color = mix(tone(RIBBON_DARK), tone(RIBBON_BODY), np.clip(0.68 + 0.5 * fold, 0, 1))
        color = mix(color, tone(RIBBON_SHINE), 0.65 * edge * np.ones_like(fold))
        self.solid.add(place, normal, color, 0.75, RIBBON_M, along[:, None])

    def _bow(self) -> None:
        for side, length, rise, width in BOW_RINGS:
            s = np.linspace(0, 1, math.ceil(2.6 * length * self.k * DENSITY), dtype=np.float32)
            out = np.clip(np.sin(math.pi * s), 0, 1) ** 0.75
            spine = np.stack([side * length * out, KNOT + rise * out + 9 * np.sin(TAU * s) * out,
                              BOW_DEPTH + 11 * np.cos(math.pi * s) * (0.35 + out)], -1).astype(np.float32)
            lean = unit(np.stack([np.full_like(s, -0.22 * side * np.sign(rise + 12)), np.ones_like(s), 0.35 * np.cos(math.pi * s)], -1))
            pleat = 0.35 + 0.9 * np.exp(-((out - 0.3) / 0.35) ** 2)
            self._ribbon(spine, lean, width * (0.30 + 0.70 * out) * (1 - 0.34 * smoothstep(0.72, 1.0, out)), out * 0, pleat[:, None])
        s = np.linspace(-1, 1, math.ceil(40 * self.k), dtype=np.float32)
        spine = np.stack([9.5 * s, KNOT + 0 * s, BOW_DEPTH + 15 + 5 * np.sqrt(1.02 - s ** 2)], -1)
        self._ribbon(spine, np.broadcast_to(np.array([0.06, 1, 0], np.float32), (len(s), 3)), 10.5 - 1.5 * (1 - s ** 2), 0 * s, 0.5)
        angle = np.linspace(0, TAU, math.ceil(170 * self.k * DENSITY), dtype=np.float32)
        band = np.stack([17.0 * np.sin(angle), KNOT + 0 * angle, 17.0 * np.cos(angle)], -1)
        self._ribbon(band, np.broadcast_to(np.array([0, 1, 0], np.float32), (len(angle), 3)), np.full(len(angle), 7.5, np.float32), 0 * angle, 0.4)

    def _tails(self) -> None:
        for number, (points, width) in enumerate(BOW_TAILS):
            s = np.linspace(0, 1, math.ceil(170 * self.k * DENSITY), dtype=np.float32)
            flat = spline(points, s)
            twist = 0.95 * np.sin(TAU * 1.25 * s + 1.9 * number)
            spine = np.stack([flat[:, 0], KNOT + flat[:, 1], BOW_DEPTH + 8 + 7 * np.sin(5 * s + number)], -1)
            tangent = unit(np.gradient(flat, axis=0))
            across = np.stack([-tangent[:, 1] * np.cos(twist), tangent[:, 0] * np.cos(twist), np.sin(twist)], -1)
            self._ribbon(spine, across, width * (0.55 + 0.45 * smoothstep(0, 0.2, s)), s, 0.35)

    def _paper(self) -> None:
        for scale, height, folds, offset, dark, body in PAPER_SHEETS:
            rows = math.ceil(PAPER_HEIGHT * height * 1.5 * self.k * DENSITY)
            columns = math.ceil(TAU * PAPER_RADIUS[1] * 1.25 * self.k * DENSITY)
            t, a = np.meshgrid(np.linspace(0, 1, rows, dtype=np.float32), np.linspace(0, TAU, columns, dtype=np.float32), indexing="ij")
            bend = folds * a / TAU + offset + 0.35 * np.sin(3 * a + offset)
            pleat = 2 * np.abs(bend - np.floor(bend) - 0.5)
            corner = 1 + 0.20 * np.sin(4 * a + 2.1 * offset) + 0.09 * np.sin(7 * a + offset)
            radius = scale * (PAPER_RADIUS[0] + (PAPER_RADIUS[1] - PAPER_RADIUS[0]) * t ** 0.80 + PAPER_PLEAT * (pleat - 0.5) * (0.25 + t))
            place = np.stack([radius * np.sin(a), KNOT - PAPER_HEIGHT * height * t * corner, radius * np.cos(a)], -1).astype(np.float32)
            crease = np.exp(-((1 - pleat) / 0.09) ** 2) + 0.6 * np.exp(-(pleat / 0.07) ** 2)
            fiber = 0.5 + 0.5 * bumps(place * np.array([2.3, 0.9, 2.3], np.float32))
            color = mix(tone(dark), tone(body), np.clip(0.42 + 0.42 * pleat + 0.16 * fiber + 0.15 * t, 0, 1))
            color = color * (1 - 0.38 * np.exp(-(pleat / 0.10) ** 2))[..., None]
            color = mix(color, tone(PAPER_CREASE), 0.30 * np.clip(crease, 0, 1))
            powder = smoothstep(0.955, 0.985, t + 0.020 * bumps(place * 0.8))
            color = mix(color, tone(SNOW) * 1.15, powder)
            self.solid.add(place, grid_normals(place), color, 0.12, PAPER_M, 0.0)

    def _fallen(self) -> None:
        for x, z in FALLEN:
            radius = self.rng.uniform(*BERRY_RADIUS)
            height = GROUND - float(ground_rise(x, z)) - 0.62 * radius
            self.berries.append((np.array([x, height, z], np.float32), unit(self.rng.normal(0, 1, 3)), radius, 0.95))

    def _caps(self) -> None:
        rng = self.rng
        self.snow_from = len(self.berries)
        for place, out, radius, _ in self.berries[:self.snow_from]:
            rise = -float(unit(out)[1])
            if rise < 0.02 or rng.random() > CAP_SHARE:
                continue
            size = radius * rng.uniform(*CAP_SIZE) * (0.82 + 0.18 * rise)
            shift = np.array([rng.uniform(-0.14, 0.14), -0.50, rng.uniform(-0.10, 0.12)], np.float32) * radius
            self.berries.append((place + shift, out, size, 1.0))
            if rise > 0.55 and rng.random() < 0.55:
                shift = np.array([rng.uniform(-0.8, 0.8), -0.45, rng.uniform(-0.5, 0.8)], np.float32) * radius
                self.berries.append((place + shift, out, radius * rng.uniform(0.55, 0.8), 1.0))

    def _crystals(self):
        rng, parts = np.random.default_rng((SEED, 9)), []
        for number in range(CRYSTALS):
            angle, share = number * 2.39996, (number % 4) / 3
            front = max(0.0, math.cos(angle))
            lean = math.radians(CRYSTAL_LEAN[0] + (CRYSTAL_LEAN[1] - CRYSTAL_LEAN[0]) * np.clip(share + rng.uniform(-0.15, 0.15), 0, 1))
            length = (CRYSTAL_LENGTH[1] - (CRYSTAL_LENGTH[1] - CRYSTAL_LENGTH[0]) * share) * rng.uniform(0.82, 1.08) * (1 - CRYSTAL_FRONT * front)
            radius = rng.uniform(*CRYSTAL_RADIUS) * (0.72 + 0.28 * length / CRYSTAL_LENGTH[1])
            away = CRYSTAL_RING[0] + (CRYSTAL_RING[1] - CRYSTAL_RING[0]) * share
            flat = np.array([math.sin(angle), 0, math.cos(angle)], np.float32)
            base = flat * away + np.array([0, GROUND + 8, 0], np.float32)
            axis = unit(flat * math.sin(lean) - np.array([0, math.cos(lean), 0], np.float32) + rng.normal(0, 0.05, 3))
            side = unit(np.cross(axis, (0.3, 0.2, 0.9)))
            other = np.cross(axis, side)
            turns = TAU * np.arange(7) / 6 + rng.uniform(0, 1) + np.append(rng.uniform(-0.16, 0.16, 6), 0)
            turns[6] = turns[0] + TAU
            ring = np.cos(turns)[:, None] * side + np.sin(turns)[:, None] * other
            shoulder = length - radius * rng.uniform(1.1, 2.3) - rng.uniform(0, 0.5, 7)[:, None] * radius
            shoulder[6] = shoulder[0]
            low, high = ring * radius * 1.06, ring * radius * 0.88 + axis * shoulder
            apex = axis * length + (side * rng.uniform(-0.35, 0.35) + other * rng.uniform(-0.35, 0.35)) * radius
            rng.random()  # rastgele sayı sırası korunur; kristal biçimleri değişmesin
            for face in range(6):
                for tip in (False, True):
                    a, b = (high[face], high[face + 1]) if tip else (low[face], low[face + 1])
                    c, d = (apex, apex) if tip else (high[face], high[face + 1])
                    rows = math.ceil(max(math.dist(a, c), math.dist(b, d)) * self.k * DENSITY) + 2
                    columns = math.ceil(math.dist(a, b) * self.k * DENSITY) + 2
                    u, v = np.meshgrid(np.linspace(0, 1, rows, dtype=np.float32), np.linspace(0, 1, columns, dtype=np.float32), indexing="ij")
                    u3, v3 = u[..., None], v[..., None]
                    local = (a * (1 - v3) + b * v3) * (1 - u3) + (c * (1 - v3) + d * v3) * u3
                    normal = unit(np.cross(b - a, (c + d) / 2 - (a + b) / 2))
                    normal = normal if normal @ ring[face] > 0 else -normal
                    wide = math.dist(a, b) * (1 - u) if tip else np.full_like(u, math.dist(a, b))
                    edge = np.exp(-(np.minimum(v, 1 - v) * wide / 0.62) ** 2)
                    edge = np.maximum(edge, np.exp(-((u if tip else 1 - u) * math.dist(a, c) / 0.62) ** 2))
                    along = local @ axis / length
                    mist = np.clip(0.5 + 0.5 * bumps(local * 1.6 + number * 7), 0, 1) ** 2
                    crack = np.exp(-((local @ unit(side + 0.8 * axis) + 2.5 * bumps(local * 0.7) - radius * rng.uniform(-0.4, 2.5)) / 0.5) ** 2)
                    root = smoothstep(0.42, 0.05, along)
                    alpha = np.clip(CRYSTAL_ALPHA * (0.6 + 0.9 * mist) + CRYSTAL_EDGE * edge + 0.16 * crack + 0.50 * root, 0, 0.94)
                    color = mix(tone(ICE_DEEP), tone(ICE_BODY), np.clip(0.25 + 0.7 * along, 0, 1)) * rng.uniform(0.62, 1.20)
                    color = mix(color, tone(ICE_EDGE), np.clip(edge + 0.75 * root + 0.3 * crack, 0, 1))
                    size = rows * columns
                    parts.append((np.broadcast_to(base, (size, 3)), local.reshape(-1, 3), np.broadcast_to(normal, (size, 3)), color.reshape(-1, 3),
                                  alpha.ravel(), edge.ravel(), np.full(size, math.cos(angle) > -0.15)))
        return tuple(np.concatenate(part).astype(bool if i == 6 else np.float32) for i, part in enumerate(zip(*parts)))


class Scene:
    def __init__(self, width: int, height: int):
        self.width, self.height = width, height
        self.k = width / (FRAME_WIDTH * VIEW_WIDTH)
        self.bouquet = Bouquet(self.k)
        self.light = unit(LIGHT)
        rng = np.random.default_rng((SEED, 5))
        self.snow_place = rng.random((FLAKES, 2))
        self.snow_depth = rng.random(FLAKES) ** 1.6
        rng.random(3 * FLAKES)  # rastgele sayı sırası korunur; ışık dizisi değişmesin
        share = (np.arange(BULBS) + 0.5) / BULBS
        rise, angle = 0.50 - 1.42 * share, TAU * BULB_TURNS * share
        flat = np.sqrt(1 - np.minimum(np.abs(rise), 0.97) ** 2)
        ways = np.stack([flat * np.sin(angle), rise, flat * np.cos(angle)], -1)
        self.bulb_place = np.array(DOME_CENTER) + ways * (np.array(DOME_SIZE) + rng.uniform(14, 22, (BULBS, 1))) + rng.normal(0, 3.0, (BULBS, 3))
        self.bulb_wave = (0.5 + 0.5 * np.cos(TAU * (BULB_SHIFT - 2 * share))) ** 5
        self.flake_place = rng.random((CRYSTAL_FLAKES, 2))
        self.flake_near = np.sort(rng.random(CRYSTAL_FLAKES))
        self.flake_turn = rng.uniform(0, TAU, CRYSTAL_FLAKES)
        self.flake_tilt = 0.62 + 0.38 * np.cos(rng.uniform(0, TAU, CRYSTAL_FLAKES))
        ways = unit(rng.normal(0, 1, (SPARKLES, 3)) * (1, 0.8, 1))
        self.sparkle_place = np.array([0, 365, 0]) + ways * rng.uniform(0.75, 1.35, (SPARKLES, 1)) * (150, 170, 120)
        self.sparkle_glow = (0.5 + 0.5 * np.cos(rng.uniform(0, TAU, SPARKLES))) ** 7
        self.sparkle_size = rng.uniform(*SPARKLE_SIZE, SPARKLES)

    def _chill(self, place: np.ndarray) -> tuple[np.ndarray, np.ndarray]:
        # Buketin merkezinden uzaklaştıkça buz incelir; dış kenarlarda kırağı ve sıcak bir ışıltı kalır.
        far = np.clip(np.linalg.norm(place - np.array(DOME_CENTER, np.float32), axis=-1) / 185.0 + 0.10 * bumps(place), 0, 1)
        melt = 1.1 - 0.9 * far
        flash = 1 - smoothstep(0.06, 0.50, melt)
        cold = 1 - smoothstep(-0.05, 0.28, melt)
        return cold.astype(np.float32), flash.astype(np.float32)

    def project(self, place: np.ndarray):
        x, y, z = place[..., 0], place[..., 1], place[..., 2]
        rise = np.clip((KNOT - y) / 330.0, 0, None)
        x = x + SWAY * rise ** 1.5 * np.sin(SWAY_BEND - 1.8 * rise)
        scale = CAMERA_DISTANCE / (CAMERA_DISTANCE - z)
        return (x - CAMERA_CENTER[0]) * scale * self.k + self.width / 2, (y - CAMERA_CENTER[1]) * scale * self.k + self.height / 2, z

    def _cells(self, x: np.ndarray, y: np.ndarray):
        col, row = np.floor(x).astype(np.int64), np.floor(y).astype(np.int64)
        inside = (col >= 0) & (col < self.width) & (row >= 0) & (row < self.height)
        return row * self.width + col, inside

    def _draw(self, place, normal, color, gloss, kind, cold, flash) -> None:
        x, y, z = self.project(place)
        cell, inside = self._cells(x, y)
        pick = np.flatnonzero(inside)
        cell, z = cell[pick], z[pick].astype(np.float32)
        np.maximum.at(self.depth, cell, z)
        near = z >= self.depth[cell]
        pick, cell = pick[near], cell[near]
        normal = normal[pick]
        normal = normal * np.where(normal[:, 2:] < 0, -1.0, 1.0)
        color, cold, flash = color[pick], cold[pick, None], flash[pick, None]
        rough = bumps(place[pick] * 1.3)
        kind = kind[pick] if isinstance(kind, np.ndarray) else kind
        snow = np.where((kind >= ORANGE_M) & (kind <= RIBBON_M) & (kind != PAPER_M), TRIM_SNOW, SNOW_COVER) * smoothstep(0.44, 0.66, 0.40 * rough - normal[:, 1])
        color = color * (1 - cold) + cold * tone(FROST) * (0.46 + 1.5 * (color @ LUMA))[:, None]
        color = mix(color, tone(SNOW), snow)
        gloss = (gloss[pick] if isinstance(gloss, np.ndarray) else gloss) * (1 - snow) * (1 - 0.5 * cold[:, 0])
        self.image[cell] = self._shade(normal, color, gloss) + THAW_LIGHT * 0.30 * flash * tone(WARM_WHITE) * (0.3 + color)
        self.kind[cell] = np.where(snow > 0.5, SNOW_M, kind)

    def _shade(self, normal: np.ndarray, color: np.ndarray, gloss) -> np.ndarray:
        toward = normal @ self.light
        lit = AMBIENT + DIFFUSE * np.clip(0.18 + 0.82 * toward, 0, 1)
        half = unit(self.light + np.array([0, 0, 1], np.float32))
        shine = gloss * (0.45 * np.clip(normal @ half, 0, 1) ** 26)
        rim = 0.55 * np.clip(normal @ unit(BACK_LIGHT), 0, 1) * np.clip(1.15 - normal[:, 2], 0, 1)
        return (color * lit[:, None] + np.asarray(shine)[..., None] * tone(WARM_WHITE) + (rim * (0.35 + color.max(axis=1)))[:, None] * tone(RIM)).astype(np.float32)

    def render(self) -> tuple[np.ndarray, np.ndarray, int, float]:
        self.image = np.zeros((self.width * self.height, 3), np.float32)
        self.kind = np.zeros(self.width * self.height, np.uint8)
        self.depth = np.full(self.width * self.height, -1e4, np.float32)
        self._leaves()
        self._solids()
        lit, glow, frost = self._berries()
        self._contact()
        self._ground(glow)
        self._ice(False)
        self._ice(True)
        self._snow()
        self._sparkle()
        self._bulbs()
        self._snowflakes()
        return self.image.reshape(self.height, self.width, 3), self.kind.reshape(self.height, self.width), lit, frost

    def _leaves(self) -> None:
        base, local, normal, color = self.bouquet.leaves
        place = base[:, None, None] + local
        cold, flash = (np.broadcast_to(part[:, None, None], place.shape[:3]).ravel() for part in self._chill(base))
        self._draw(place.reshape(-1, 3), normal.reshape(-1, 3), color.reshape(-1, 3), 0.55, LEAF_M, cold, flash)

    def _solids(self) -> None:
        mesh = self.bouquet.solid
        place = mesh.place + (TAIL_SWAY * mesh.along ** 1.3 * np.sin(TAIL_BEND - 3.0 * mesh.along))[:, None] * np.array([1, 0, 0.3], np.float32)
        self._draw(place, mesh.normal, mesh.color, mesh.gloss, mesh.kind, *self._chill(place))

    def _berries(self) -> tuple[int, float, float]:
        b = self.bouquet
        x, y, z = self.project(b.berry_place)
        radius = b.berry_radius * self.k * CAMERA_DISTANCE / (CAMERA_DISTANCE - z)
        cold, flash = self._chill(b.berry_place)
        glow = 0.16 * b.berry_glint * (1 - cold) + THAW_LIGHT * flash
        reach = math.ceil(float(radius.max())) + 1
        row, col = (grid.ravel() for grid in np.mgrid[-reach:reach + 1, -reach:reach + 1])
        left, top = np.floor(x).astype(np.int64), np.floor(y).astype(np.int64)
        nx = (left[:, None] + col + 0.5 - x[:, None]) / radius[:, None]
        ny = (top[:, None] + row + 0.5 - y[:, None]) / radius[:, None]
        far = nx ** 2 + ny ** 2
        inside = (far < 1) & (left[:, None] + col >= 0) & (left[:, None] + col < self.width) & (top[:, None] + row >= 0) & (top[:, None] + row < self.height)
        owner, spot = np.nonzero(inside)
        cell = (top[owner] + row[spot]) * self.width + left[owner] + col[spot]
        nz = np.sqrt(1 - far[inside])
        deep = (z[owner] + nz * radius[owner] / self.k).astype(np.float32)
        np.maximum.at(self.depth, cell, deep)
        near = deep >= self.depth[cell]
        owner, cell = owner[near], cell[near]
        normal = np.stack([nx[inside][near], ny[inside][near], nz[near]], -1).astype(np.float32)
        self.image[cell] = self._berry_color(normal, b.berry_out[owner], owner, glow[owner].astype(np.float32), cold[owner, None])
        self.kind[cell] = np.where(b.berry_snow[owner], SNOW_M, BERRY_M)
        return int((~b.berry_snow).sum()), float(((1 - cold) * (0.5 + glow)).mean()), float(cold.mean())

    def _berry_color(self, normal, out, berry, glow, cold) -> np.ndarray:
        b = self.bouquet
        toward = normal @ self.light
        lit = np.clip(0.20 + 0.80 * toward, 0, 1) * b.berry_shade[berry]
        body = mix(tone(BERRY_DARK), tone(BERRY_BODY), smoothstep(0.04, 0.80, lit))
        body = mix(body, tone(BERRY_WARM), 0.55 * smoothstep(0.70, 1.0, lit) + 0.14 * b.berry_warm[berry])
        bounce = np.clip(normal @ unit((0.5, 0.8, 0.25)), 0, 1) ** 2
        body = body + (0.20 * bounce)[:, None] * tone(BERRY_WARM)
        body = mix(body, tone(BERRY_TIP), 0.85 * smoothstep(0.955, 0.985, (normal * out).sum(axis=1)))
        half = unit(self.light + np.array([0, 0, 1], np.float32))
        shine = 0.78 * smoothstep(0.930, 0.992, normal @ half) * b.berry_shade[berry]
        rim = 0.60 * np.clip(normal @ unit(BACK_LIGHT), 0, 1) * np.clip(1.1 - normal[:, 2], 0, 1)
        body = body * (0.30 + 0.70 * normal[:, 2:] ** 0.8)
        color = body + shine[:, None] * tone(BERRY_SHINE) + 0.45 * rim[:, None] * tone(RIM)
        color = color * (1 + 0.9 * glow)[:, None] + (0.36 * glow * normal[:, 2] ** 3 * (0.3 + lit))[:, None] * tone(EMBER)
        speck = smoothstep(0.35, 0.8, bumps(normal * 9 + 5 * b.berry_place[berry]) - 0.9 * normal[:, 1])
        color = mix(color, tone(FROST) * (0.35 + 0.65 * lit)[:, None], 0.55 * speck)
        ice = mix(tone(ICE_DEEP), tone(ICE_EDGE), smoothstep(0.0, 0.62, lit)) * (0.40 + 0.60 * normal[:, 2:])
        color = color * (1 - cold) + cold * (ice + shine[:, None] + 0.6 * rim[:, None] * tone(RIM))
        white = b.berry_snow[berry]
        soft = np.clip(lit[white] + 0.10 * bumps(normal[white] * 5 + b.berry_place[berry[white]]), 0, 1)
        color[white] = mix(tone(SNOW_SHADE), tone(SNOW), smoothstep(0.12, 0.72, soft)) * (0.62 + 0.40 * soft)[:, None] + 0.22 * glow[white, None] * tone(EMBER)
        return color.astype(np.float32)

    def _contact(self) -> None:
        depth = np.maximum(self.depth, -170).reshape(self.height, self.width)
        around = box_blur(box_blur(depth, max(1, round(CONTACT_REACH * self.k)), 0), max(1, round(CONTACT_REACH * self.k)), 1)
        shade = np.clip((around - depth) / 26.0, 0, 1).ravel()
        fade = 0.60 + 0.40 * smoothstep(-90, 70, self.depth)
        self.image *= ((1 - CONTACT_SHADOW * shade) * fade)[:, None]

    def _ground(self, glow: float) -> None:
        slope = (np.arange(self.height, dtype=np.float32) + 0.5 - self.height / 2) / self.k
        first = int(np.argmax(slope > (GROUND - CAMERA_CENTER[1] - 30) * CAMERA_DISTANCE / (CAMERA_DISTANCE - GROUND_DEPTH)))
        slope = slope[first:, None]
        across = ((np.arange(self.width, dtype=np.float32) + 0.5 - self.width / 2) / self.k)[None]
        rise = np.zeros((len(slope), self.width), np.float32)
        for _ in range(4):
            share = (GROUND - rise - CAMERA_CENTER[1]) / slope
            x, z = across * share, CAMERA_DISTANCE * (1 - share)
            rise = 0.5 * rise + 0.5 * ground_rise(x, z)
        ripple = 0.22 * np.sin(0.22 * x + 1.5 * np.sin(0.09 * z)) * np.sin(0.13 * z + 0.05 * x)
        tall = ground_rise(x, z) + ripple
        east = ground_rise(x + 1, z) - tall + ripple + 0.045 * np.cos(0.22 * x + 1.5 * np.sin(0.09 * z))
        north = ground_rise(x, z + 1) - tall + ripple
        normal = unit(np.stack([-east, -np.ones_like(east), -north], -1))
        lit = np.clip((normal @ self.light - 0.26) * 1.55, 0, 1)
        far = np.hypot(x, z * 0.8)
        pool = np.exp(-(far / GROUND_REACH) ** 2) * smoothstep(GROUND_DEPTH, GROUND_DEPTH * 0.45, z)
        shade = 1 - 0.62 * np.exp(-((x + 135 * self.light[0]) / 105) ** 2 - ((z + 30) / 78) ** 2) - 0.30 * np.exp(-(far / 48) ** 2)
        color = mix(tone(SNOW_SHADE), tone(SNOW), lit) * (GROUND_LIGHT * pool * np.clip(shade, 0.1, 1) * (0.45 + 0.75 * lit))[..., None]
        color = color + (0.30 * glow * np.exp(-(far / 150) ** 2) * (0.4 + lit))[..., None] * tone(EMBER)
        grain = np.sin(np.floor(x / 1.6) * 12.9898 + np.floor(z / 3.2) * 78.233) * 43758.5453
        color = color * (1 + 1.6 * ((grain - np.floor(grain)) > 0.986) * pool)[..., None]
        cell = np.flatnonzero((z.ravel() > self.depth[first * self.width:]) & (z.ravel() > GROUND_DEPTH) & (z.ravel() < 0.8 * CAMERA_DISTANCE))
        target = cell + first * self.width
        self.image[target] = color.reshape(-1, 3)[cell]
        self.depth[target] = z.ravel()[cell]
        self.kind[target] = GROUND_M

    def _ice(self, front: bool) -> None:
        base, local, normal, color, alpha, edge, near = self.bouquet.ice
        pick = np.flatnonzero(near == front)
        x, y, z = self.project(base[pick] + local[pick])
        cell, inside = self._cells(x, y)
        inside &= np.where(inside, z > self.depth[np.where(inside, cell, 0)], False)
        pick, cell, z = pick[inside], cell[inside], z[inside].astype(np.float32)
        layer = np.full_like(self.depth, -1e4)
        np.maximum.at(layer, cell, z)
        top = z >= layer[cell]
        pick, cell = pick[top], cell[top]
        facet = normal[pick]
        half = unit(self.light + np.array([0, 0, 1], np.float32))
        facing = np.abs(facet @ self.light)
        shine = 1.1 * np.abs(facet @ half) ** 16 + 0.35 * np.clip(facet @ unit(BACK_LIGHT), 0, 1) ** 2
        row = np.clip(cell // self.width + np.round(facet[:, 1] * REFRACTION * self.k).astype(np.int64), 0, self.height - 1)
        col = np.clip(cell % self.width + np.round(facet[:, 0] * REFRACTION * self.k).astype(np.int64), 0, self.width - 1)
        source = row * self.width + col
        behind = self.image[np.where(self.depth[source] < z[top], source, cell)]
        paint = color[pick] * (alpha[pick] * (0.42 + 0.85 * facing))[:, None] + (shine * (0.25 + alpha[pick]))[:, None] * tone(ICE_EDGE)
        self.image[cell] = behind * (1 - 0.85 * alpha[pick])[:, None] + paint
        self.kind[cell[(alpha[pick] > 0.30) | (self.kind[cell] <= GROUND_M)]] = ICE_M

    def _spots(self, x, y, z, light, size, color) -> None:
        reach = max(1, math.ceil(2.2 * float(np.max(size))))
        row, col = (grid.ravel() for grid in np.mgrid[-reach:reach + 1, -reach:reach + 1])
        left, top = np.floor(x).astype(np.int64)[:, None] + col, np.floor(y).astype(np.int64)[:, None] + row
        far = ((left + 0.5 - x[:, None]) ** 2 + (top + 0.5 - y[:, None]) ** 2) / np.asarray(size).reshape(-1, 1) ** 2
        spot = np.asarray(light)[:, None] * np.exp(-far)
        keep = (spot > 0.02) & (left >= 0) & (left < self.width) & (top >= 0) & (top < self.height)
        cell = (top * self.width + left)[keep]
        spot = np.where(np.broadcast_to(np.asarray(z)[:, None], keep.shape)[keep] > self.depth[cell], spot[keep], 0)
        total = np.bincount(cell, spot, self.width * self.height).astype(np.float32)
        lit = np.flatnonzero(total > 0.01)
        self.image[lit] += np.minimum(total[lit], 2.5)[:, None] * color
        self.kind[lit[total[lit] > 0.16]] = SPARK_M

    def _snow(self) -> None:
        near = self.snow_depth
        high, wide = self.height / self.k + 30, self.width / self.k + 40
        y = self.snow_place[:, 1] * high - 15
        x = self.snow_place[:, 0] * wide - 20
        size = (FLAKE_SIZE[0] + (FLAKE_SIZE[1] - FLAKE_SIZE[0]) * near) * self.k * 0.8
        depth = np.where(near > 0.45, 500.0, -300.0)
        self._spots(x * self.k, y * self.k, depth, FLAKE_LIGHT * (0.30 + 0.70 * near), size, tone(SNOW))

    def _snowflakes(self) -> None:
        near, turn, tilt = self.flake_near, self.flake_turn, self.flake_tilt
        high, wide = self.height / self.k + 40, self.width / self.k + 60
        y = (self.flake_place[:, 1] * high - 20) * self.k
        x = (self.flake_place[:, 0] * wide - 30) * self.k
        arm = (CRYSTAL_FLAKE_SIZE[0] + (CRYSTAL_FLAKE_SIZE[1] - CRYSTAL_FLAKE_SIZE[0]) * near ** 2.2) * self.k
        for i in range(CRYSTAL_FLAKES):
            reach = math.ceil(1.15 * arm[i])
            left, right = max(0, int(x[i]) - reach), min(self.width, int(x[i]) + reach + 1)
            top, bottom = max(0, int(y[i]) - reach), min(self.height, int(y[i]) + reach + 1)
            if left >= right or top >= bottom:
                continue
            dx = (np.arange(left, right) + 0.5 - x[i])[None] / (arm[i] * tilt[i])
            dy = (np.arange(top, bottom) + 0.5 - y[i])[:, None] / arm[i]
            far, angle = np.hypot(dx, dy), np.arctan2(dy, dx) + turn[i]
            part = np.abs((angle / (TAU / 6)) % 1.0 - 0.5) * TAU / 6
            along, across = far * np.cos(TAU / 12 - part), far * np.sin(TAU / 12 - part)
            thin = max(0.60 * self.k / arm[i], 0.055)
            twig = np.abs(across - 0.9 * (along - 0.48)) * 0.75
            shape = np.exp(-(across / thin) ** 2) * (along < 1) + 0.8 * np.exp(-(twig / thin) ** 2) * (across < 0.26) * (along > 0.46) * (arm[i] > 7 * self.k)
            light = (CRYSTAL_FLAKE_LIGHT * (0.45 + 0.55 * near[i]) * np.clip(shape, 0, 1) * smoothstep(1.12, 0.85, far)).ravel().astype(np.float32)
            target = (np.arange(top, bottom)[:, None] * self.width + np.arange(left, right)).ravel()
            if near[i] < 0.45:
                light = light * (self.depth[target] < GROUND_DEPTH)
            lit = light > 0.12
            target, light = target[lit], light[lit, None]
            self.image[target] = self.image[target] * (1 - np.clip(light, 0, 0.9)) + light * tone(SNOW)
            self.kind[target] = SPARK_M

    def _star(self, x: float, y: float, size: float, light: float, color: np.ndarray) -> None:
        arm = size * self.k
        reach = math.ceil(1.5 * arm)
        left, right = max(0, int(x) - reach), min(self.width, int(x) + reach + 1)
        top, bottom = max(0, int(y) - reach), min(self.height, int(y) + reach + 1)
        if left >= right or top >= bottom or light < 0.03:
            return
        dx = np.abs(np.arange(left, right) + 0.5 - x)[None]
        dy = np.abs(np.arange(top, bottom) + 0.5 - y)[:, None]
        thin = max(0.6, SPARKLE_WIDTH * self.k)
        star = np.exp(-(dy / thin) ** 2 - (dx / (0.55 * arm)) ** 2) + np.exp(-(dx / thin) ** 2 - (dy / (0.55 * arm)) ** 2)
        star = (light * (star + 0.9 * np.exp(-(dx ** 2 + dy ** 2) / (1.6 * self.k) ** 2))).ravel().astype(np.float32)
        target = (np.arange(top, bottom)[:, None] * self.width + np.arange(left, right)).ravel()
        self.image[target] += star[:, None] * color
        self.kind[target[star > 0.35]] = SPARK_M

    def _bulbs(self) -> None:
        x, y, z = self.project(self.bulb_place.astype(np.float32))
        shown = np.flatnonzero(z > 25)
        wave = self.bulb_wave[shown]
        x, y, z, light = x[shown], y[shown], z[shown] + 60, BULB_LIGHT * (0.30 + 0.70 * wave)
        kind = self.kind.copy()
        self._spots(x, y, z, 0.26 * light, np.full(len(x), BULB_SIZE[1] * self.k), tone(BULB_COLOR))
        self.kind = kind
        self._spots(x, y, z, light, np.full(len(x), BULB_SIZE[0] * self.k), tone(BULB_COLOR))
        for i in np.flatnonzero(wave > 0.35):
            self._star(x[i], y[i], 8.0 * float(wave[i]), 0.8 * float(light[i]), tone(BULB_COLOR))

    def _sparkle(self) -> None:
        x, y, _ = self.project(self.sparkle_place.astype(np.float32))
        glow = self.sparkle_glow
        for i in np.flatnonzero(glow > 0.03):
            self._star(x[i], y[i], self.sparkle_size[i] * (0.45 + 0.55 * glow[i]), SPARKLE_LIGHT * float(glow[i]), tone(WARM_WHITE))


def load_font(size: int, bold: bool = False) -> pygame.font.Font:
    return pygame.font.Font(pygame.font.match_font(FONT_NAMES, bold=bold), size)


class Painter:
    def __init__(self, width: int, height: int):
        self.size = (width, height)
        self.k = width / WIDTH
        self.canvas = pygame.Surface(self.size, 0, 32)
        size = max(5, round(CHAR_SIZE * self.k))
        font = load_font(size, BOLD)
        self.cell_w = font.size("0")[0]
        self.cell_h = max(1, round(size * LINE_HEIGHT))
        self.cols, self.rows = width // self.cell_w, height // self.cell_h
        self.grid_size = (self.cols * self.cell_w, self.rows * self.cell_h)
        self.sample = (self.cols * CELL_SAMPLES[0], self.rows * CELL_SAMPLES[1])
        self.scene = Scene(self.sample[0], round(self.sample[0] * self.grid_size[1] / self.grid_size[0]))
        self._build_atlas(font)
        self._build_letters()
        self._build_bloom()

    def _build_atlas(self, font: pygame.font.Font) -> None:
        self.chars = sorted(set(" " + "".join(WORDS.values()) + EDGE_CHARS))
        self.blank = self.chars.index(" ")
        self.atlas = np.zeros((len(self.chars), self.cell_w, self.cell_h), np.uint32)
        shapes = np.zeros((len(self.chars), CELL_SAMPLES[0] * CELL_SAMPLES[1]), np.float32)
        for i, char in enumerate(self.chars):
            cell = pygame.Surface((self.cell_w, self.cell_h), 0, 32)
            glyph = font.render(char, True, (255, 255, 255))
            cell.blit(glyph, (0, (self.cell_h - glyph.get_height()) // 2))
            self.atlas[i] = pygame.surfarray.array3d(cell)[:, :, 0].astype(np.uint32) * 0x010101
            small = pygame.transform.smoothscale(cell, CELL_SAMPLES)
            shapes[i] = pygame.surfarray.array3d(small)[:, :, 0].T.ravel() / 255.0
        self.edge_codes = np.array([self.chars.index(char) for char in dict.fromkeys(EDGE_CHARS)])
        shapes = shapes[self.edge_codes]
        shapes = shapes - shapes.mean(axis=1, keepdims=True)
        self.edge_shapes = (shapes / np.maximum(np.linalg.norm(shapes, axis=1, keepdims=True), 1e-6)).T

    def _build_letters(self) -> None:
        row, col = np.mgrid[0:self.rows, 0:self.cols]
        self.letters = np.full((SPARK_M + 1, self.rows, self.cols), self.blank, np.int64)
        for kind, word in WORDS.items():
            codes = np.array([self.chars.index(char) for char in word])
            self.letters[kind] = codes[(col + 5 * row) % len(word)]

    def _build_bloom(self) -> None:
        self.shrink = max(1, round(BLOOM_SCALE * self.scene.width / WIDTH))
        self.small = tuple(math.ceil(side / self.shrink) for side in (self.scene.height, self.scene.width))
        self.lerp = []
        for full, small in zip((self.scene.height, self.scene.width), self.small):
            place = np.clip((np.arange(full) + 0.5) / self.shrink - 0.5, 0, small - 1)
            low = np.minimum(place.astype(np.int64), small - 2)
            self.lerp.append((low, (place - low).astype(np.float32)))

    def _bloom(self, image: np.ndarray) -> np.ndarray:
        rows, cols = self.small
        padded = np.zeros((rows * self.shrink, cols * self.shrink, 3), np.float32)
        padded[:image.shape[0], :image.shape[1]] = np.minimum(image, BLOOM_CEILING)
        small = padded.reshape(rows, self.shrink, cols, self.shrink, 3).mean(axis=(1, 3))
        peak = small.max(axis=2, keepdims=True)
        bright = small * np.clip((peak - BLOOM_THRESHOLD) / (1 - BLOOM_THRESHOLD), 0, 1)
        glow = sum(gain * soft_blur(bright, max(1, round(radius * self.scene.width / WIDTH * BLOOM_SCALE / self.shrink))) for radius, gain in zip(BLOOM_RADII, BLOOM_GAINS))
        glow = np.maximum(glow * np.array(BLOOM_TINT, np.float32) * GLOW_LEVEL - 0.003, 0)
        (low, part), (left, share) = self.lerp
        glow = glow[low] * (1 - part)[:, None, None] + glow[low + 1] * part[:, None, None]
        return glow[:, left] * (1 - share)[None, :, None] + glow[:, left + 1] * share[None, :, None]

    def _cells(self, image: np.ndarray, kind: np.ndarray):
        across, down = CELL_SAMPLES
        if image.shape[:2] != self.sample[::-1]:
            surface = pygame.surfarray.make_surface((np.clip(image, 0, 1) * 255).astype(np.uint8).transpose(1, 0, 2))
            surface = pygame.transform.smoothscale(surface, self.sample)
            image = pygame.surfarray.array3d(surface).transpose(1, 0, 2).astype(np.float32) / 255.0
        blocks = image.reshape(self.rows, down, self.cols, across, 3).transpose(0, 2, 1, 3, 4)
        row = ((np.arange(self.sample[1]) + 0.5) * kind.shape[0] / self.sample[1]).astype(np.int64)
        col = ((np.arange(self.sample[0]) + 0.5) * kind.shape[1] / self.sample[0]).astype(np.int64)
        kind = kind[row[:, None], col].reshape(self.rows, down, self.cols, across).max(axis=(1, 3))
        return blocks.reshape(self.rows, self.cols, down * across, 3), kind

    def _characters(self, blocks: np.ndarray, kind: np.ndarray):
        color = blocks.mean(axis=2)
        char = np.take_along_axis(self.letters, kind[None].astype(np.int64), axis=0)[0]
        char[color.max(axis=2) < DARKEST_LETTER] = self.blank
        level = np.maximum(color @ LUMA, 1e-4)
        around = box_blur(box_blur(level, 1, 0), 1, 1)
        color = color * np.clip(1 + SHARPNESS * (1 - around / level), 0.65, 1.5)[..., None]
        front = self._expose(color)
        back = front * CELL_FILL
        light = blocks @ LUMA
        low, high = light.min(axis=2), light.max(axis=2)
        edge = np.flatnonzero(((high - low) > np.maximum(EDGE_CONTRAST, EDGE_SHARE * high)).ravel())
        block, light = blocks.reshape(-1, *blocks.shape[2:])[edge], light.reshape(-1, light.shape[2])[edge]
        low, high = low.ravel()[edge, None], high.ravel()[edge, None]
        share = (light - low) / (high - low)
        match = (share - share.mean(axis=1, keepdims=True)) @ self.edge_shapes
        star = kind.ravel()[edge] == SPARK_M
        char.reshape(-1)[edge] = np.where(star, char.ravel()[edge], self.edge_codes[np.argmax(match, axis=1)])
        bright = (block * (share ** 2)[..., None]).sum(axis=1) / (share ** 2).sum(axis=1, keepdims=True)
        dark = (block * ((1 - share) ** 2)[..., None]).sum(axis=1) / ((1 - share) ** 2).sum(axis=1, keepdims=True)
        front.reshape(-1, 3)[edge] = self._expose(bright * EDGE_LIGHT)
        back.reshape(-1, 3)[edge] = self._expose(dark + (block.mean(axis=1) - dark) * EDGE_FILL) * CELL_FILL
        return char, front, back

    @staticmethod
    def _expose(color: np.ndarray) -> np.ndarray:
        color = color * BRIGHTNESS
        peak = np.maximum(color.max(axis=-1, keepdims=True), 1e-6)
        shown = np.where(peak > 0.75, 1 - 0.25 * np.exp(-(np.maximum(peak, 0.75) - 0.75) / 0.25), peak)
        soft = np.where(color > 0.75, 1 - 0.25 * np.exp(-(np.maximum(color, 0.75) - 0.75) / 0.25), color)
        return 0.5 * (color * (shown / peak) + soft)

    def _layer(self, color: np.ndarray) -> pygame.Surface:
        pixels = (np.clip(color, 0, 1) * 255 + 0.5).astype(np.uint8).transpose(1, 0, 2)
        return pygame.transform.scale(pygame.surfarray.make_surface(pixels), self.grid_size).convert(self.canvas)

    def draw(self) -> pygame.Surface:
        image, kind, berries, frost = self.scene.render()
        glow = self._bloom(image)
        char, front, back = self._characters(*self._cells(image + GLOW_TINT * glow, kind))
        ink = self.atlas[char.T].transpose(0, 2, 1, 3).reshape(self.grid_size)
        mask = pygame.Surface(self.grid_size, 0, 32)
        pygame.surfarray.blit_array(mask, ink)
        letters = self._layer(front)
        letters.blit(mask, (0, 0), special_flags=pygame.BLEND_RGB_MULT)
        pygame.surfarray.blit_array(mask, 0xFFFFFF - ink)
        ground = self._layer(back)
        ground.blit(mask, (0, 0), special_flags=pygame.BLEND_RGB_MULT)
        letters.blit(ground, (0, 0), special_flags=pygame.BLEND_RGB_ADD)
        light = pygame.surfarray.make_surface((np.clip(glow, 0, 1) * 255 + 0.5).astype(np.uint8).transpose(1, 0, 2))
        self.canvas.fill(BACKGROUND)
        self.canvas.blit(pygame.transform.smoothscale(light, self.grid_size), (0, 0))
        self.canvas.blit(letters, (0, 0), special_flags=pygame.BLEND_RGB_MAX)
        return self.canvas


def show(image: pygame.Surface) -> None:
    desk_w, desk_h = pygame.display.get_desktop_sizes()[0]
    fit = min(1.0, desk_w * 0.95 / image.get_width(), desk_h * 0.88 / image.get_height())
    size = (round(image.get_width() * fit), round(image.get_height() * fit))
    window = pygame.display.set_mode(size)
    window.blit(pygame.transform.smoothscale(image, size), (0, 0))
    pygame.display.flip()
    while True:
        event = pygame.event.wait()
        if event.type == pygame.QUIT or (event.type == pygame.KEYDOWN and event.key == pygame.K_ESCAPE):
            return


def main() -> None:
    os.environ.setdefault("SDL_WINDOWS_DPI_AWARENESS", "permonitorv2")
    pygame.init()
    try:
        pygame.display.set_mode((1, 1), pygame.HIDDEN)
        print("Görsel çiziliyor...")
        image = Painter(WIDTH, HEIGHT).draw()
        path = Path(__file__).with_suffix(".png")
        pygame.image.save(image, str(path))
        print(f"Kaydedildi: {path}")
        pygame.display.set_caption(f"{path.name} - kapatmak için Esc")
        show(image)
    finally:
        pygame.quit()


if __name__ == "__main__":
    main()
