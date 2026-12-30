const SETTINGS = {
  // Scrolling
  scrollLength: "90%",   // bigger = slower reveal ("100%" fast, "250%" slow)
  smoothing: 1,           // seconds to catch up with your scroll (bigger = floatier)

  // The two lines
  lineGap: "1rem",        // starting space between the lines
  lineDistance: 80,       // how far each line moves, in pixels (0 = stay still)

  // The circle (timings are relative to the lines, which take 1)
  circleDelay: 0.2,       // how long the lines move before the circle starts
  circleDuration: 1.5,    // bigger = circle takes a larger share of the scroll
  circleEase: "power1.in", // "none" = steady, "power3.in" = slow start, fast finish

  // Colors of the next page
  pageColor: "#E3E3E1",
  textColor: "black",
};

//  EFFECT: no need to edit below this line

gsap.registerPlugin(ScrollTrigger);

gsap.set(".reveal-text", { gap: SETTINGS.lineGap });
gsap.set(".reveal-layer", {
  backgroundColor: SETTINGS.pageColor,
  color: SETTINGS.textColor,
});

const tl = gsap.timeline({
  scrollTrigger: {
    trigger: ".new-pr-page",
    start: "top top",
    end: "+=" + SETTINGS.scrollLength,
    pin: true,
    scrub: SETTINGS.smoothing,
  },
});

tl.to(".line-top",    { y: -SETTINGS.lineDistance, duration: 1, ease: "none" }, 0)
  .to(".line-bottom", { y: SETTINGS.lineDistance,  duration: 1, ease: "none" }, 0)
  .fromTo(".reveal-layer",
    { clipPath: "circle(0% at 50% 50%)" },
    {
      clipPath: "circle(75% at 50% 50%)",
      duration: SETTINGS.circleDuration,
      ease: SETTINGS.circleEase,
    },
    SETTINGS.circleDelay
  );