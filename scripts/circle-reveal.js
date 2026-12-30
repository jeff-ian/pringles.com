// ============================================================
//  KNOBS: change these, save, refresh
// ============================================================
const SETTINGS = {
  // Scrolling
  scrollLength: "120%",    // bigger = slower reveal
  smoothing: 1,            // bigger = floatier

  // The two lines
  lineGap: "1rem",         // starting space between the lines
  pushDistance: 0.28,      // how far each moves, as a share of screen height
  pushDuration: 1.2,       // bigger = slower push
  lineColorAfter: "black", // color of the lines once on the new page

  // The circle
  circleDelay: 0.1,        // head start for the lines
  circleDuration: 1.5,
  circleEase: "power1.in", // "none" = steady

  // Next page
  pageColor: "#E3E3E1",
  textColor: "black",
};

// ============================================================
//  EFFECT: no need to edit below this line
// ============================================================
gsap.registerPlugin(ScrollTrigger);

gsap.set(".reveal-text", { gap: SETTINGS.lineGap });
gsap.set(".reveal-layer", {
  backgroundColor: SETTINGS.pageColor,
  color: SETTINGS.textColor,
});

const push = () => window.innerHeight * SETTINGS.pushDistance;

const tl = gsap.timeline({
  scrollTrigger: {
    trigger: ".new-pr-page",
    start: "top top",
    end: "+=" + SETTINGS.scrollLength,
    pin: true,
    scrub: SETTINGS.smoothing,
    invalidateOnRefresh: true,   // recalculates if the window is resized
  },
});

tl.to(".line-top",    { y: () => -push(), duration: SETTINGS.pushDuration, ease: "none" }, 0)
  .to(".line-bottom", { y: () => push(),  duration: SETTINGS.pushDuration, ease: "none" }, 0)
  .fromTo(".reveal-layer",
    { clipPath: "circle(0% at 50% 50%)" },
    {
      clipPath: "circle(75% at 50% 50%)",
      duration: SETTINGS.circleDuration,
      ease: SETTINGS.circleEase,
    },
    SETTINGS.circleDelay
  )
  // Recolor the lines as the circle reaches them
  .to(".line", { color: SETTINGS.lineColorAfter, duration: 0.4 }, 0.8);