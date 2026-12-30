const slider = document.querySelector(".can-slider");
const cans = gsap.utils.toArray(".can-item");

let target = 0;    // where the wheel says we should be
let current = 0;   // where we are now

// 1. SCROLL: listen to the wheel
slider.addEventListener("wheel", (e) => {
  e.preventDefault();               // stops the page scrolling
  target -= e.deltaY * 1.15;
}, { passive: false });

// Every frame: ease towards the target and place the cans
gsap.ticker.add(() => {
  const dt = gsap.ticker.deltaTime / 1000;
  current += (target - current) * (1 - Math.exp(-2.3 * dt));

  const width = window.innerWidth;
  const spacing = width * 0.25;
  const half = (cans.length * spacing) / 2;

  cans.forEach((can, i) => {
    const x = gsap.utils.wrap(-half, half, i * spacing + current); // loop
    const across = gsap.utils.clamp(0, 1, 0.5 + x / width);        // 0 left, 1 right
    const focus = Math.sin(across * Math.PI);                      // 1 in the middle

    gsap.set(can, {
      xPercent: -50,
      yPercent: -50,
      x,
      scale: 0.55 + focus * 0.8,
      zIndex: Math.round(focus * 10),
      filter: `brightness(${0.7 + focus * 0.4})`,
    });
  });
});

// 2. ROTATION: hover, wait a moment, spin once
cans.forEach((can) => {
  const img = can.querySelector("img");

  const timer = gsap.delayedCall(0.26, () => {
    if (Math.abs(target - current) > 20) return timer.restart(true); // still moving
    gsap.fromTo(img,
      { rotationY: 0 },
      { rotationY: 360, duration: 1.5, ease: "power2.inOut",
        transformPerspective: 800, overwrite: true });
  }).pause();

  can.addEventListener("pointerenter", () => timer.restart(true));
  can.addEventListener("pointerleave", () => timer.pause());
});