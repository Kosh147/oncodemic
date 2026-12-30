#!/usr/bin/env python3
"""Reprojects NASA Blue Marble (img/bg-earth.jpg, equirectangular) to the game's Natural Earth map: img/map-earth.jpg"""
import numpy as np
from PIL import Image, ImageEnhance
W, H = 2600, 1170; src = np.asarray(Image.open('img/bg-earth.jpg').convert('RGB')); h, w = src.shape[:2]
lat = np.radians(np.linspace(-90, 90, 3601)); a = lat**2; b = a * a
yy = 262 - 181 * lat * (1.007226 + a * (0.015085 + b * (-0.044475 + 0.028874 * a - 0.005916 * b))); wf = 0.8707 - 0.131979 * a + b * (-0.013791 + b * (0.003971 * a - 0.001529 * b))
Y = (np.arange(H) + .5) * 450 / H; la = np.interp(-Y, -yy, lat); f = np.interp(la, lat, wf)
X = (np.arange(W) + .5) * 1000 / W; lon = (X[None] - 500) / (181 * f[:, None])
u = np.floor((lon / (2 * np.pi) + .5) * w).astype(int) % w; v = np.clip(((.5 - la / np.pi) * h).astype(int), 0, h - 1)[:, None]
im = Image.fromarray(src[v, u]); im = ImageEnhance.Color(im).enhance(.75); im = ImageEnhance.Brightness(im).enhance(.95)
im = Image.blend(im, Image.new('RGB', im.size, '#1a1040'), .22); im.save('img/map-earth.jpg', quality=82, optimize=True, progressive=True); print(im.size)
