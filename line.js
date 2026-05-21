let lineArray = document.querySelectorAll(".line")
let nFrom

const fra2 = [121.71]
const fra3 = [657.22, 102.69]
const fra4 = [1877.77, 486.83, 97.37]
const fra5 = [4056.91, 1283.63, 434.67, 95.08]
const fra6 = [7468.40, 2628.88, 1095.36, 410.76, 93.89]
const fra7 = [12386.05, 4659.10, 2168.60, 1006.37, 397.58, 93.18]
const fra8 = [19083.69, 7511.07, 3744.84, 1947.32, 955.95, 389.46, 92.73]
const fra9  = [27835.15, 11321.62, 5914.97, 3300.76, 1819.99, 924.21, 384.09, 92.42]
const fra10 = [38914.28, 16227.63, 8770.08, 5134.52, 3042.68, 1738.67, 902.77, 380.34, 92.20]


const waveLengthArray = [fra2,fra3,fra4,fra5,fra6,fra7,fra8, fra9, fra10]



const svgContainer = document.querySelector("#svg-container");

// 1) Build a unique list of wavelengths + file paths
const seen = new Set();
const waves = [];
waveLengthArray.forEach(fromArray => {
  fromArray.forEach(wl => {
    const key = String(wl.toFixed(2));
    if (!seen.has(key)) {
      seen.add(key);
      waves.push({ wl: key, file: `./waveSVG/${key}.svg` });
    }
  });
});

// 2) Fetch, parse, tag with data-wavelength, and append
Promise.all(
  waves.map(({ wl, file }) =>
    fetch(file)
      .then(res => res.text())
      .then(svgText => ({ wl, svgText }))
  )
).then(items => {
  const parser = new DOMParser();

  items.forEach(({ wl, svgText }) => {
    const doc = parser.parseFromString(svgText, "image/svg+xml");
    const svgEl = doc.documentElement; // <svg> root

    // tag it so we can address/show/hide by wavelength
    svgEl.setAttribute("data-wavelength", wl);
    svgEl.classList.add("wave-svg");

    // import into this document & hide initially
    const imported = document.importNode(svgEl, true);
    imported.style.display = "none";
    svgContainer.appendChild(imported);
  });
});

function showWaveByWavelength(wl) {
  const all = svgContainer.querySelectorAll('svg[data-wavelength]');
  let current = null;
  // console.log('var i showWaveByWaveLength()')

  all.forEach(svg => {
    const svgWL = Number(svg.dataset.wavelength);
    const same = Math.abs(svgWL - wl) < 0.02; // tolerance
    svg.style.display = same ? "block" : "none";
    if (same) current = svg;
  });

  if (!current) {
    console.warn(`No match found for wavelength ≈ ${wl}`);
    return;
  }

  const paths = current.querySelectorAll('path, line, polyline, polygon');
  paths.forEach(path => {
    if (typeof path.getTotalLength !== "function") return;
    const length = path.getTotalLength();
    gsap.set(path, { strokeDasharray: length, strokeDashoffset: length });
    gsap.to(path, { strokeDashoffset: 0, duration: 1, ease: "power1.inOut" });
  });
}


// let animateUV = gsap.timeline({})
// animateUV.to("#UV", {scale: 2, color: "#ffffff", duration: .25, ease: "power3.out"})
// animateUV.to("#UV", {scale: 2, color: "#ffffff", duration: 3.5, ease: "linear"})
// animateUV.to("#UV", {scale: 1, color: "#333333", duration: .5, ease: "elastic"})
// animateUV.pause()

let animateUV = gsap.timeline({})
animateUV.to("#UV", {scale: 2.5, duration: .35, ease: "elastic"})
animateUV.to("#UV", {scale: 2, duration: 3.5, ease: "linear"})
animateUV.to("#UV", {scale: 1, duration: .5, ease: "elastic"})
animateUV.pause()

let animateIR = gsap.timeline({})
animateIR.to("#IR", {scale: 2.5, duration: .35, ease: "elastic"})
animateIR.to("#IR", {scale: 2, duration: 3.5, ease: "linear"})
animateIR.to("#IR", {scale: 1, duration: .5, ease: "elastic"})
animateIR.pause()


// const svg = document.getElementById("toLine")


// const pt = svg.createSVGPoint()
// pt.y = 3

// const svgPoint = pt.matrixTransform(svg.getScreenCTM().inverse())
// const baseY = 10

// console.log(yPositionsVH)
// const i1 = 5
// const i2 = 2

// line.setAttribute("y1", 100 - ((yPositionsVH[i1-1] * 9 + yPositionsVH[i1-2])/ 10))
// line.setAttribute("y2", 100 - ((yPositionsVH[i2-1] * 9 + yPositionsVH[i2])/ 10))

// function makeLineTimeline(lineSelector, y1Target, y2Target, duration = .75) {
//   const tl = gsap.timeline({ paused: true }); // paused so you control when to play
  
//   tl.to(lineSelector, {
//     attr: { y1: y1Target, y2: y2Target },
//     strokeOpacity: 1,
//     duration,
//     ease: "elastic.out(.5, 0.25)"
//   });
//   tl.to(lineSelector, {
//     strokeOpacity: 0,
//     duration: .5,
//     ease: "power1.out"
//   })

//   return tl;
// }

  function makeLineTimeline(lineSelector, y1Target, y2Target, duration = 0.75) {
    const tl = gsap.timeline({ paused: true });
    const poly = document.getElementById("arrow");
    const line = document.querySelector(lineSelector);
    poly.setAttribute("points",`0 ${y1Target - 1} 1 ${y1Target} 2 ${y1Target -1}`)
    line.setAttribute("y1", y1Target)
    line.setAttribute("y2", y1Target)

    // Animate the line
    tl.to(lineSelector, {
      attr: { y1: y1Target, y2: y2Target },
      strokeOpacity: 1,
      duration,
      ease: "elastic.out(0.05, 0.45)",
      // ease: "power1.out",
      onUpdate() {
        // keep the arrowhead in sync with the current y2
        
        

        const y2 = parseFloat(line.getAttribute("y2"));
        // update the arrow tip points relative to y2
        poly.setAttribute("points", `0 ${y2 - 1} 1 ${y2} 2 ${y2 - 1}`);
      },

      onStart() {
        // Kill any lingering opacity tweens on the arrow
        gsap.killTweensOf(poly);
        gsap.set(poly, { strokeOpacity: 1 });   // ensure visible
      },
      onComplete() {
        gsap.to(poly, {
          strokeOpacity: 0,
          duration: 0.5,
          ease: "power1.out",
          overwrite: "auto"           // ✅ prevents stacking fade-outs
        });
      }
    });

    // fade out
    tl.to(lineSelector, {
      strokeOpacity: 0,
      duration: 0.5,
      ease: "power1.out"
    });

    return tl;
  }



lineArray.forEach((line) => {
    line.addEventListener('click', function(){
        nFrom = this.dataset.n
        wlText = document.getElementById("wl-text")
        wlTextFromTo = document.getElementById("wl-text-from-to")
        // console.log('nFrom = ' + nFrom.toString())
        // console.log(`nTo = ${nTo}`)
        // console.log(waveLengthArray[nFrom-2][Math.abs(nFrom-nTo-1)])
        // console.log('nTo = ' + nTo.toString())
        // console.log(nTo + 1 - nFrom)
        // console.log(waveLengthArray[nFrom-2])
        // console.log('nTo < nFrom: ')
        // console.log(nTo < nFrom)

        if (parseInt(nTo) < parseInt(nFrom)) {
            delay = 0
            if(nTo == 2 && nFrom < 9) {
                document.querySelectorAll('.spectral-line')[nFrom-3].classList.remove('hidden')
                // console.log(document.querySelectorAll('.spectral-line')[nFrom-3])
                delay = 300
            }
            setTimeout(() => {
                // console.log(Math.abs(nFrom-nTo-1))
                wl = waveLengthArray[nFrom-2][Math.abs(nFrom-nTo-1)]
                // console.log(wl)
                showWaveByWavelength(wl)
                wlText.classList.add('hidden')
                wlTextFromTo.classList.add('hidden')


                const lineFrom = 100 - ((yPositionsVH[nFrom-1] * 9 + yPositionsVH[nFrom-2])/ 10)
                const lineTo = 100 - ((yPositionsVH[nTo-1] * 9 + yPositionsVH[nTo])/ 10)

                // const line = document.querySelector("line")
                // const poly = document.querySelector("polyline");
                // line.setAttribute("y1", lineFrom)
                // line.setAttribute("y2", lineFrom)

                const lineTL = makeLineTimeline("line", lineFrom, lineTo);
                lineTL.play();

                if(wl > 780) {
                  animateIR.pause(0).kill(true);
                  animateIR.play()
                  // console.log("Infrafrød")
                }else if (wl < 385) {
                  // console.log("Ultrafiolett")
                  animateUV.pause(0).kill(true);
                  animateUV.play()
                }
                
                
    
    
                setTimeout(() => {
                    wlText.innerHTML = wl.toFixed(2).toString() + ' nm'
                    wlTextFromTo.innerHTML = + nFrom.toString() + " - " + nTo.toString()
                    wlText.classList.remove('hidden')
                    wlTextFromTo.classList.remove('hidden')
    
                }, 1500)
            }, delay)
        }
    })
})

// fra 2 til 1
// nFrom = 2
// hvis nTo < nFrom {
//  bølgelengde = waveLengthArray[nFrom - 2][Math.abs(nTo-nFrom)]
//}


// From n=3 to n=2, wavelength: 657.22 nm.
// From n=4 to n=2, wavelength: 486.83 nm.
// From n=5 to n=2, wavelength: 434.67 nm.
// From n=6 to n=2, wavelength: 410.76 nm.
// From n=7 to n=2, wavelength: 397.58 nm.
// From n=8 to n=2, wavelength: 389.46 nm.

