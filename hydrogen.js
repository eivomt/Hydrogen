const waveLengths = [657.22, 486.83, 434.67, 410.76, 397.58, 389.46];

/** Map wavelength in nm (approx 380–780) to RGB (0–255), with intensity fade at edges */
function wavelengthToRGB(lambda) {
  let R=0, G=0, B=0;

  if (lambda >= 380 && lambda < 440) { R = -(lambda - 440) / (440 - 380); G = 0; B = 1; }
  else if (lambda >= 440 && lambda < 490) { R = 0; G = (lambda - 440) / (490 - 440); B = 1; }
  else if (lambda >= 490 && lambda < 510) { R = 0; G = 1; B = -(lambda - 510) / (510 - 490); }
  else if (lambda >= 510 && lambda < 580) { R = (lambda - 510) / (580 - 510); G = 1; B = 0; }
  else if (lambda >= 580 && lambda < 645) { R = 1; G = -(lambda - 645) / (645 - 580); B = 0; }
  else if (lambda >= 645 && lambda <= 780) { R = 1; G = 0; B = 0; }
  else { R = G = B = 0; } // out of range = black

  // Intensity factor near vision limits
  let S = 1;
  if (lambda > 700) {
    S = 0.3 + 0.7 * (780 - lambda) / (780 - 700);
  } else if (lambda < 420) {
    S = 0.3 + 0.7 * (lambda - 380) / (420 - 380);
  }

  // Gamma correction
  const gamma = 0.8;
  const to8bit = v => Math.round(255 * Math.pow(v * S, gamma));

  return {
    r: to8bit(Math.max(0, Math.min(1, R))),
    g: to8bit(Math.max(0, Math.min(1, G))),
    b: to8bit(Math.max(0, Math.min(1, B))),
  };
}

function RGBToHSL(r,g,b) {
  r/=255; g/=255; b/=255;
  const cmin=Math.min(r,g,b), cmax=Math.max(r,g,b), delta=cmax-cmin;
  let h=0, s=0, l=(cmax+cmin)/2;
  if (delta !== 0) {
    if (cmax === r) h = ((g-b)/delta) % 6;
    else if (cmax === g) h = (b-r)/delta + 2;
    else h = (r-g)/delta + 4;
    h = Math.round(h*60); if (h<0) h+=360;
    s = delta === 0 ? 0 : delta / (1 - Math.abs(2*l - 1));
  }
  return { h, s: +(s*100).toFixed(1), l: +(l*100).toFixed(1) };
}

// Nice-looking triple: darker outer glow, vivid mid, bright inner
function makeTripletFromHSL({h, s, l}) {
  const clamp = v => Math.max(0, Math.min(100, v));
  const outer = `hsl(${h} ${s}% ${clamp(l - 15)}%)`;
  const mid   = `hsl(${h} ${s}% ${clamp(l)}%)`;
  const inner = `hsl(${h} ${s}% ${clamp(l + 25)}%)`;
  return { outer, mid, inner };
}

// function nmToVW(nm) {
//   const min = 380, max = 780;
//   const t = (nm - min) / (max - min);
//   const background = document.querySelector(".background")
//   let backgroundHeight = background.getBoundingClientRect().height * 100 / window.innerHeight
//   backgroundHeight = Math.round(backgroundHeight)
//   const pct = Math.max(0, Math.min(1, t)) * backgroundHeight;
//   return `${pct}vw`;
// }

// function addSpectralLine(container, triplet, nm) {
//   const line = document.createElement('div');
//   line.className = 'spectral-line';
//   line.style.setProperty('--outer', triplet.outer);
//   line.style.setProperty('--mid', triplet.mid);
//   line.style.setProperty('--inner', triplet.inner);
//   line.style.setProperty('--width', Math.round(document.querySelector(".background").getBoundingClientRect().width * 100 / window.innerWidth).toString() + "vw");

//   // Fixed positioning per your request
//   line.style.top = nmToVW(nm); // 380nm→0vw ... 780nm→100vw

//   const mid = document.createElement('div');
//   mid.className = 'spectral-mid';

//   const inner = document.createElement('div');
//   inner.className = 'spectral-inner';

//   mid.appendChild(inner);
//   line.appendChild(mid);

//   // You can append to document.body or your .background; fixed takes it out of flow.
//   (container || document.body).appendChild(line);
// }

function nmToPercent(nm){
  const min = 380, max = 780;
  return 100 - ((nm - min) / (max - min)) * 100;   // percentage of container height
}

function addSpectralLine(container, triplet, nm) {
  const line = document.createElement('div');
  line.className = 'spectral-line';
  line.style.setProperty('--outer', triplet.outer);
  line.style.setProperty('--mid',   triplet.mid);
  line.style.setProperty('--inner', triplet.inner);

  line.style.top = nmToPercent(nm) + '%';    // place within the container

  const mid = document.createElement('div');
  mid.className = 'spectral-mid';
  const inner = document.createElement('div');
  inner.className = 'spectral-inner';
  mid.appendChild(inner);
  line.appendChild(mid);
  line.classList.add('hidden')

  container.appendChild(line);
}

(function render() {
  const root = document.getElementById('spectra'); // your .background
  waveLengths.forEach(nm => {
    const {r,g,b} = wavelengthToRGB(nm);
    const hsl = RGBToHSL(r,g,b);
    const triplet = makeTripletFromHSL(hsl);
    addSpectralLine(root, triplet, nm);
  });
})();