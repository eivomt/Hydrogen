import math

def sine_to_svg(wavelength, amplitude, x, y, filepath="sine.svg"):
    """
    Write an SVG file containing a sine wave.

    Parameters
    ----------
    wavelength : float
        Distance (in SVG pixels) for one full 2π sine cycle along the x-axis.
    amplitude : float
        Peak height of the wave (in SVG pixels). The wave is centered vertically.
    x : int or float
        SVG width in pixels.
    y : int or float
        SVG height in pixels.
    filepath : str, optional
        Where to write the SVG. Defaults to "sine.svg".

    Returns
    -------
    str
        The SVG markup that was written to the file.
    """
    if wavelength <= 0:
        raise ValueError("wavelength must be > 0")
    if amplitude <= 0:
        raise ValueError("amplitude must be > 0")
    if x <= 0 or y <= 0:
        raise ValueError("x and y (SVG dimensions) must be > 0")

    width = float(x)
    height = float(y)
    A = float(amplitude)
    cx = 0.0
    mid_y = height / 2.0

    # Keep the wave inside the viewBox (a tiny margin is nice for aesthetics)
    margin = 2.0
    A = min(A, max(0.0, mid_y - margin))

    # Choose a reasonable sampling density: ~1 sample per pixel, min 400, capped at 5000
    samples = int(max(400, min(5000, round(width))))
    if samples < 2:
        samples = 2
    dx = width / (samples - 1)

    # Build a path string: "M x0 y0 L x1 y1 L x2 y2 ..."
    points = []
    for i in range(samples):
        xi = i * dx
        yi = mid_y - A * math.sin(2.0 * math.pi * xi / float(wavelength))
        # Keep a few decimals to keep file size small but the curve smooth
        points.append((round(xi, 3), round(yi, 3)))

    # Write SVG
    path_cmds = [f"M {points[0][0]} {points[0][1]}"] + [f"L {px} {py}" for (px, py) in points[1:]]
    path_d = " ".join(path_cmds)

    svg = f'''<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg"
     width="{width}" height="{height}" viewBox="0 0 {width} {height}">
  <path d="{path_d}"
        fill="none"
        stroke="#ddd"
        stroke-width="4"
        stroke-linecap="round"
        stroke-linejoin="round"/>
</svg>
'''
    with open(filepath, "w", encoding="utf-8") as f:
        f.write(svg)
    return svg

# opp til n = 20
# wavelengths = [121.71,102.69,657.22,97.37,486.83,1877.77,95.08,434.67,1283.63,4056.91,93.89,410.76,1095.36,2628.88,7468.40,93.18,397.58,1006.37,2168.60,4659.10,12386.05,92.73,389.46,955.95,1947.32,3744.84,7511.07,19083.69,92.42,384.09,924.21,1819.99,3300.76,5914.97,11321.62,27835.15,92.20,380.34,902.77,1738.67,3042.68,5134.52,8770.08,16227.63,38914.28,92.04,377.60,887.54,1683.04,2876.28,4677.85,7516.69,12401.32,22365.98,52594.90,91.92,375.55,876.29,1643.05,2761.42,4381.46,6779.73,10515.50,16899.91,29873.59,69150.86,91.82,373.97,867.73,1613.22,2678.19,4175.56,6299.11,9402.75,14199.29,22357.08,38887.35,88856.00,91.75,372.73,861.06,1590.31,2615.64,4025.47,5963.65,8674.40,12601.46,18636.42,28864.08,49544.19,111984.15,91.69,371.73,855.75,1572.29,2567.26,3912.02,5717.99,8164.21,11552.68,16430.47,23895.28,36512.16,61981.02,138809.17,91.64,370.92,851.46,1557.85,2528.98,3823.82,5531.50,7789.26,10815.95,14979.35,20944.46,30044.29,45392.59,76334.76,169604.88,91.60,370.25,847.93,1546.08,2498.11,3753.68,5385.92,7503.65,10273.00,13957.69,18999.91,26198.11,37151.89,55596.64,92742.32,204645.13,91.56,369.69,845.00,1536.36,2472.81,3696.86,5269.70,7279.96,9858.28,13203.06,17628.36,23659.88,32246.13,45286.49,67215.57,111340.61,244203.77,91.53,369.21,842.53,1528.22,2451.80,3650.09,5175.19,7100.82,9532.61,12625.37,16613.41,21866.91,29004.82,39143.25,54516.55,80340.66,132266.57,288554.63,91.51,368.81,840.43,1521.34,2434.14,3611.09,5097.14,6954.70,9271.11,12170.72,15835.02,20538.09,26712.36,35080.31,46944.21,64910.51,95063.20,155657.11,337971.55]

# kun synlige bølger
# wavelengths = [657.22,486.83,434.67,410.76,397.58,389.46]

# wavelengths = [121.71,102.69,657.22,97.37,486.83,1877.77,95.08,434.67,1283.63,4056.91,93.89,410.76,1095.36,2628.88,7468.40,93.18,397.58,1006.37,2168.60,4659.10,12386.05,92.73,389.46,955.95,1947.32,3744.84,7511.07,19083.69]

wavelengths = [27835.15, 11321.62, 5914.97, 3300.76, 1819.99, 924.21, 384.09, 92.42, 38914.28, 16227.63, 8770.08, 5134.52, 3042.68, 1738.67, 902.77, 380.34, 92.20]


for wavelength in wavelengths:
    sine_to_svg(wavelength/2,100,600,100,'./waveSVG/' + str(wavelength) + '.svg')
