let lineArray = document.querySelectorAll(".line")
let nFrom

const fra2 = [121.71]
const fra3 = [657.22, 102.69]
const fra4 = [1877.77, 486.83, 97.37]
const fra5 = [4056.91, 1283.63, 434.67, 95.08]
const fra6 = [7468.40, 2628.88, 1095.36, 410.76, 93.89]
const fra7 = [12386.05, 4659.10, 2168.60, 1006.37, 397.58, 93.18]
const fra8 = [19083.69, 7511.07, 3744.84, 1947.32, 955.95, 389.46, 92.73]

const waveLengthArray = [fra2,fra3,fra4,fra5,fra6,fra7,fra8]



const svgContainer = document.querySelector("#svg-container");

// 1) Build a unique list of wavelengths + file paths
const seen = new Set();
const waves = [];
waveLengthArray.forEach(fromArray => {
  fromArray.forEach(wl => {
    const key = String(wl);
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
  // hide others
  svgContainer.querySelectorAll('svg[data-wavelength]').forEach(svg => {
    svg.style.display = svg.getAttribute('data-wavelength') === String(wl) ? 'block' : 'none';
  });

  const current = svgContainer.querySelector(`svg[data-wavelength="${wl}"]`);
  if (!current) return;

  const paths = current.querySelectorAll('path, line, polyline, polygon'); // stroke-able shapes
  gsap.set(paths, { drawSVG: '0%' });
  gsap.to(paths, { duration: 1, drawSVG: '100%', stagger: 0.05, ease: 'power1.inOut' });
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



lineArray.forEach((line) => {
    line.addEventListener('click', function(){
        nFrom = this.dataset.n
        wlText = document.getElementById("wl-text")
        console.log('nFrom = ' + nFrom.toString())
        // console.log('nTo = ' + nTo.toString())
        // console.log(nTo + 1 - nFrom)
        // console.log(waveLengthArray[nFrom-2])

        if (nTo < nFrom) {
            delay = 0
            if(nTo == 2) {
                document.querySelectorAll('.spectral-line')[nFrom-3].classList.remove('hidden')
                console.log(document.querySelectorAll('.spectral-line')[nFrom-3])
                delay = 300
            }
            setTimeout(() => {
                console.log(Math.abs(nFrom-nTo-1))
                wl = waveLengthArray[nFrom-2][Math.abs(nFrom-nTo-1)]
                console.log(wl)
                showWaveByWavelength(wl)
                wlText.classList.add('hidden')
    
                if(wl > 780) {
                  animateIR.pause(0).kill(true);
                  animateIR.play()
                  console.log("Infrafrød")
                }else if (wl < 385) {
                  console.log("Ultrafiolett")
                  animateUV.pause(0).kill(true);
                  animateUV.play()
                }
                
    
    
    
                setTimeout(() => {
                    wlText.innerHTML = wl.toString() + ' nm'
                    wlText.classList.remove('hidden')
    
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

