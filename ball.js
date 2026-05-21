/**
 * Hydrogen positions with friendlier spacing for UI.
 * Smallest = n1, largest = 100 - n1.
 *
 * mode "blend": mix physical spacing with uniform spacing (0..1)
 *   - mix = 0 uses pure physics
 *   - mix = 1 becomes perfectly even
 *
 * mode "gamma": compress dynamic range of physical gaps
 *   - 0 < gamma <= 1; smaller gamma => more even
 *
 * @param {number} x    number of levels (>=2)
 * @param {number} n1   smallest value (0..50)
 * @param {object} opts { mode: "blend"|"gamma", mix: 0..1, gamma: 0..1 }
 * @returns {number[]}  length x, ascending
 */

let invisibleLine = document.querySelectorAll(".line")[0]
// console.log(invisibleLine)
invisibleLine.style.backgroundColor = "rgba(144,144,144,0)"

function hydrogenSeriesUI(x = 8, n1 = 20, opts = {}) {
  const { mode = "blend", mix = 0.4, gamma = 0.45 } = opts;

  if (!Number.isInteger(x) || x < 2) throw new Error("x must be an integer ≥ 2");
  if (typeof n1 !== "number" || n1 < 0 || n1 > 50) throw new Error("n1 must be 0..50");

  const min = n1;
  const max = 100 - n1;
  if (min >= max) throw new Error("n1 must be < 50");

  // Bohr energies E_n = -13.6 / n^2  (n = 1..x)
  const E = Array.from({ length: x }, (_, i) => -13.6 / Math.pow(i + 1, 2));
  const gaps = Array.from({ length: x - 1 }, (_, i) => Math.abs(E[i + 1] - E[i]));

  let t; // normalized 0..1 positions

  if (mode === "gamma") {
    // compress large gaps, boost small ones
    const g = gaps.map(g => Math.pow(g, gamma));
    const cum = [0];
    for (let i = 1; i < x; i++) cum[i] = cum[i - 1] + g[i - 1];
    const total = cum[cum.length - 1] || 1;
    t = cum.map(c => c / total);
  } else {
    // default "blend": lerp physical positions with uniform spacing
    const cum = [0];
    for (let i = 1; i < x; i++) cum[i] = cum[i - 1] + gaps[i - 1];
    const total = cum[cum.length - 1] || 1;
    const phys = cum.map(c => c / total);
    const uni = Array.from({ length: x }, (_, i) => i / (x - 1));
    t = phys.map((p, i) => (1 - mix) * p + mix * uni[i]);
  }

  // Scale to [min, max]
  const scaled = t.map(v => min + v * (max - min));
  return scaled.map(v => Math.round(v * 1000) / 1000); // tidy decimals
}

// Examples:
// More even but still physical-ish:
// const arr1 = hydrogenSeriesUI(8, 20, { mode: "blend", mix: 0.45 });

// Stronger “spread out high n”:
// const arr2 = hydrogenSeriesUI(8, 20, { mode: "gamma", gamma: 0.5 });
// Hardcoded Y positions in vh
let yPositionsVH = hydrogenSeriesUI(10,20, {mode: "gamma"})
// yPositionsVH = yPositionsVH.slice().reverse()
// console.log(yPositionsVH)

const container = document.querySelector(".line-container");
const ball = document.querySelector(".ball");
const lines = document.querySelectorAll(".line");

let nTo = 1

// Set line positions based on vh
lines.forEach((line, index) => {
    // const vhValue = 90 - yPositionsVH[index] *1.3;
    const vhValue = 100 - yPositionsVH[index];
    if (vhValue !== undefined) {
        // Convert vh to pixels relative to viewport height
        // const pixelPos = ((vhValue / 100) * window.innerHeight) - 1.5;
        // line.style.top = vhValue + "vh";
        line.style.transform = 'translate3d(0px,' + vhValue + "vh,0px)";
    }
});

// Use GSAP Draggable
Draggable.create(ball, {
    type: "y",
    bounds: container,
    onDragEnd: snapToClosestLine // snap only when released
});

// Snap ball to the closest line
function snapToClosestLine() {
    // Find closest line based on Y distance
    let closestLine = null;
    let minDistance = Infinity;


    lines.forEach(line => {
        const lineY = line.getBoundingClientRect().top + line.offsetHeight / 2;
        const ballY = this.endY + ball.offsetHeight / 2; // GSAP gives us final position

        // console.log(ballY)

        const distance = Math.abs(lineY - ballY);

        if (distance < minDistance) {
            minDistance = distance;
            closestLine = line;
        }
    });

    if (closestLine) {

        invisibleLine.style.backgroundColor = "rgba(144,144,144,1)"
        // console.log(closestLine)
        invisibleLine = closestLine
        invisibleLine.style.backgroundColor = "rgba(144,144,144,0)"
        nTo = closestLine.dataset.n
        // console.log("nTo: " + nTo + ' typeof nTo: ' + typeof(nTo))
        // Get line position inside container
        const containerTop = container.getBoundingClientRect().top;
        // const targetY = closestLine.getBoundingClientRect().top - containerTop;
        const targetY = yPositionsVH[parseInt(nTo) -1];
        // const targetY = closestLine.getBoundingClientRect().top

        gsap.to(ball, {
            // y: targetY + 1.5 - ball.offsetHeight / 2,
            y: 100 - targetY + 'vh',
            duration: 0.4,
            ease: "back.out(1.5)"
        });
    }
}

        gsap.to(ball, {
            y:  100 - yPositionsVH[0] + 'vh',
            duration: 0.4,
            ease: "back.out(1.5)"
        });