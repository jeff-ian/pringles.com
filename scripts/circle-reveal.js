{
  // ====== KNOBS ======
    const SETTINGS = {
    // Reveal
    revealScroll: 150,      // % of screen height to open the circle
    pushDistance: 0.36,     // how far each line moves, share of screen height
    fadeDistance: 100,      // bigger = lines fade more slowly
    pageColor: "#DFB75B",   // color inside the circle
    pause: 0.3,             // rest between the circle and the cans

    // Cans
    arcRadius: 0.5,         // wheel size (bigger = flatter arc)
    arcStep: 22,            // degrees between cans
    mainScale: 1.2,         // middle can size
    sideScale: 0.85,        // neighbor size
    shrink: 0.12,           // extra shrink for outer cans
    blur: 5,                // blur strength
    blurStart: 1,           // steps from the middle that stay sharp
    blurMax: 10,            // maximum blur in pixels
    spinTime: 1.5,          // seconds for one hover spin
    scrollPerCan: 100,      // % of screen height per can
    smoothing: 0.5,         // bigger = floatier
  };

  // ====== CANS ======
  gsap.registerPlugin(ScrollTrigger);

  const track = document.querySelector(".can-track");
  const originals = gsap.utils.toArray(".can-stage");
  originals.forEach((can) => track.appendChild(can.cloneNode(true)));

  const cans = gsap.utils.toArray(".can-stage");
  const wrap = gsap.utils.wrap(-cans.length / 2, cans.length / 2);
  const state = { index: 0 };

  function render() {
    const radius = window.innerWidth * SETTINGS.arcRadius;

    cans.forEach((can, i) => {
      const offset = wrap(i - state.index);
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
        filter: `blur(${Math.min(SETTINGS.blurMax, Math.max(0, d - SETTINGS.blurStart) * SETTINGS.blur)}px)`,
        autoAlpha: gsap.utils.clamp(0, 1, 3 - d),
      });
    });
  }

  // ====== ONE TIMELINE: reveal, pause, cans ======
  gsap.set(".reveal-layer", { backgroundColor: SETTINGS.pageColor });

  const steps = originals.length;
  let cansStart = 1;   // where the cans begin, as a share of the whole scroll

    // Draws the circle and fades each line as the edge passes it
  const section = document.querySelector(".new-pr-page");
  const layer = document.querySelector(".reveal-layer");
  const lines = gsap.utils.toArray(".line");
  const circle = { size: 0 };

  function drawCircle() {
    layer.style.clipPath = `circle(${circle.size}% at 50% 50%)`;

    const box = section.getBoundingClientRect();
    const radius = (circle.size / 100) * Math.hypot(box.width, box.height) / Math.SQRT2;

    lines.forEach((line) => {
      const r = line.getBoundingClientRect();
      // distance from the circle's center to the line's nearest edge
      const distance = Math.abs(r.top + r.height / 2 - (box.top + box.height / 2)) - r.height / 2;
      const passed = gsap.utils.clamp(0, 1, (radius - distance) / SETTINGS.fadeDistance);
      gsap.set(line, { autoAlpha: 1 - passed });
    });
  }

  const tl = gsap.timeline({ defaults: { ease: "none" } });
  const push = () => window.innerHeight * SETTINGS.pushDistance;

  tl.to(".line-top",    { y: () => -push(), duration: 1.2 }, 0)
    .to(".line-bottom", { y: () => push(),  duration: 1.2 }, 0)
    .to(circle, { size: 75, duration: 1.5, ease: "power1.in", onUpdate: drawCircle }, 0.1);

  const revealTime = tl.duration();   // circle is fully open here
  const cansTime = revealTime * (steps * SETTINGS.scrollPerCan) / SETTINGS.revealScroll;

  tl.to(state, { index: steps, duration: cansTime, onUpdate: render },
        revealTime + SETTINGS.pause);

  cansStart = (revealTime + SETTINGS.pause) / tl.duration();

  ScrollTrigger.create({
    animation: tl,
    trigger: ".new-pr-page",
    start: "top top",
    end: "+=" + (tl.duration() / revealTime) * SETTINGS.revealScroll + "%",
    pin: true,
    scrub: SETTINGS.smoothing,
    invalidateOnRefresh: true,
    snap: (p) => {               // snap only once the cans are turning
      if (p < cansStart) return p;
      const step = (1 - cansStart) / steps;
      return cansStart + Math.round((p - cansStart) / step) * step;
    },
  });

    // ====== HOVER SPIN (main can only) ======
  cans.forEach((can, i) => {
    const body = can.querySelector(".can-body");
    const image = new Image();
    image.src = body.style.backgroundImage.slice(5, -2);
    let spin;
    let done = false;               // one spin per hover

    can.addEventListener("pointermove", () => {
      const isMain = Math.abs(wrap(i - state.index)) < 0.3;
      if (done || !isMain || !image.naturalWidth || spin?.isActive()) return;
      done = true;

      const lap = body.offsetHeight * image.naturalWidth / image.naturalHeight;
      const move = { px: 0 };

      spin = gsap.to(move, {
        px: -lap,
        duration: SETTINGS.spinTime,
        ease: "power2.inOut",
        onUpdate: () => { body.style.backgroundPositionX = `calc(50% + ${move.px}px)`; },
        onComplete: () => { body.style.backgroundPositionX = "50%"; },
      });
    });

    can.addEventListener("pointerleave", () => { done = false; });
  });

  window.addEventListener("resize", render);
  render();
}