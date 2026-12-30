{// ====== KNOBS ======
const SETTINGS = {
  spacing: 0.18,        // gap between cans, as a share of screen width
  shrink: 0.15,         // how much smaller each step away from the middle is
  scrollPerCan: 100,    // scroll needed per can, in % of screen height
  smoothing: 0.5,       // bigger = floatier
};

// ====== EFFECT ======
gsap.registerPlugin(ScrollTrigger);

const track = document.querySelector(".can-track");
const originals = gsap.utils.toArray(".can-stage");

// Copy your 4 cans once, so both sides of the main can stay filled
originals.forEach((can) => track.appendChild(can.cloneNode(true)));

const cans = gsap.utils.toArray(".can-stage");
const half = cans.length / 2;
const wrap = gsap.utils.wrap(-half, half);
const state = { index: 0 };          // which can is in the middle

function render() {
  cans.forEach((can, i) => {
    const offset = wrap(i - state.index);   // 0 = middle, -1 = left, 1 = right
    const distance = Math.abs(offset);

    gsap.set(can, {
      xPercent: -50,
      yPercent: -50,
      x: offset * window.innerWidth * SETTINGS.spacing,
      y: 0,
      scale: 1 - distance * SETTINGS.shrink,
      zIndex: 10 - Math.round(distance),
      autoAlpha: gsap.utils.clamp(0, 1, 3 - distance),  // shows 2 per side
    });
  });
}

// Scrolling moves the cans to the left, one at a time
const steps = originals.length - 1;

gsap.to(state, {
  index: steps,
  ease: "none",
  onUpdate: render,
  scrollTrigger: {
    trigger: ".can-slider",
    start: "top top",
    end: "+=" + steps * SETTINGS.scrollPerCan + "%",
    pin: true,
    scrub: SETTINGS.smoothing,
    snap: 1 / steps,               // settles with a can in the middle
  },
});

window.addEventListener("resize", render);
render();}