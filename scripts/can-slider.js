// Braces keep these variables separate from circle-reveal.js
{
  // ====== KNOBS ======
  const SETTINGS = {
    arcRadius: 0.5,     // wheel size, share of screen width (bigger = flatter arc)
    arcStep: 22,        // degrees between neighbouring cans
    mainScale: 1.25,    // size of the middle can
    sideScale: 0.85,    // size of the cans next to it
    shrink: 0.12,       // further shrink for the outer cans
    blur: 3,            // pixels of blur per step from the middle
    spinTime: 1.5,      // seconds for one hover spin
    laps: 1,            // times round all the flavours
    scrollPerCan: 100,  // % of screen height per can
    smoothing: 0.5,     // bigger = floatier
  };

  // ====== SETUP ======
  gsap.registerPlugin(ScrollTrigger);

  const track = document.querySelector(".can-track");
  const originals = gsap.utils.toArray(".can-stage");

  // Copy the cans once so the wheel stays filled on both sides
  originals.forEach((can) => track.appendChild(can.cloneNode(true)));

  const cans = gsap.utils.toArray(".can-stage");
  const half = cans.length / 2;
  const wrap = gsap.utils.wrap(-half, half);
  const state = { index: 0 };       // which can is at the top

  // ====== ARC LAYOUT ======
  function render() {
    const radius = window.innerWidth * SETTINGS.arcRadius;

    cans.forEach((can, i) => {
      const offset = wrap(i - state.index);      // 0 = top of the wheel
      const d = Math.abs(offset);
      const angle = offset * SETTINGS.arcStep;
      const rad = angle * Math.PI / 180;
      const scale = d < 1
        ? gsap.utils.interpolate(SETTINGS.mainScale, SETTINGS.sideScale, d)
        : SETTINGS.sideScale - (d - 1) * SETTINGS.shrink;

      gsap.set(can, {
        xPercent: -50,
        yPercent: -50,
        x: radius * Math.sin(rad),
        y: radius * (1 - Math.cos(rad)),
        rotation: angle,
        scale,
        zIndex: 10 - Math.round(d),
        filter: `blur(${d * SETTINGS.blur}px)`,
        autoAlpha: gsap.utils.clamp(0, 1, 3 - d),
      });
    });
  }

  // ====== SCROLL ======
  const steps = originals.length * SETTINGS.laps;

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
      snap: 1 / steps,              // settle with a can at the top
    },
  });

  // ====== HOVER SPIN (main can only) ======
  cans.forEach((can, i) => {
    const body = can.querySelector(".can-body");
    const image = new Image();      // to learn the label's shape
    image.src = body.style.backgroundImage.slice(5, -2);
    let spin;

    can.addEventListener("pointerenter", () => {
      const isMain = Math.abs(wrap(i - state.index)) < 0.1;
      if (!isMain || !image.naturalWidth || spin?.isActive()) return;

      const lap = body.offsetHeight * image.naturalWidth / image.naturalHeight;
      const start = body.style.backgroundPositionX || "50%";
      const move = { px: 0 };

      spin = gsap.to(move, {
        px: -lap,
        duration: SETTINGS.spinTime,
        ease: "power2.inOut",
        onUpdate: () => { body.style.backgroundPositionX = `calc(${start} + ${move.px}px)`; },
        onComplete: () => { body.style.backgroundPositionX = start; },
      });
    });
  });

  window.addEventListener("resize", render);
  render();
}