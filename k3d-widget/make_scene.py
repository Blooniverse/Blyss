# pip install k3d==3.3.1 numpy, then: python make_scene.py
from pathlib import Path

import k3d
import numpy as np

plot = k3d.plot()
t = np.linspace(-3, 3, 80, dtype=np.float32)
x, y = np.meshgrid(t, t)
plot += k3d.surface((np.sin(x * 2) * np.cos(y * 2)).astype(np.float32),
                    xmin=-3, xmax=3, ymin=-3, ymax=3, color=0x3A7BD6)
plot += k3d.points(np.random.randn(2000, 3).astype(np.float32), point_size=.08, color=0xD9774A)

target = Path(__file__).parent / "widgets" / "scene.k3d"
target.write_bytes(plot.get_binary_snapshot())
