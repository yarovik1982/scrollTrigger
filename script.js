(() => {
  const { gsap, ScrollTrigger } = window;

  if (!gsap || !ScrollTrigger) {
    console.error("GSAP/ScrollTrigger not loaded: check local vendor scripts.");
    return;
  }

  gsap.registerPlugin(ScrollTrigger);

  const stage = document.querySelector("#stack-stage");
  const scrollArea = document.querySelector("#stack-scroll");
  const sections = gsap.utils.toArray(".section");

  if (!stage || !scrollArea || sections.length === 0) return;

  document.documentElement.style.setProperty("--stack-count", String(sections.length));

  gsap.set(sections, { zIndex: (i) => i + 1 });
  gsap.set(sections.slice(3), { autoAlpha: 0 });

  // Prepare per-section intro states
  gsap.set(".section-2", { x: "-100%" });
  gsap.set(".section-3", { x: "100%" });
  gsap.set(".section-4", {
    y: 120,
    rotationX: 65,
    scale: 0.92,
    transformPerspective: 1000,
    filter: "blur(14px)",
  });

  const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

  tl.to(
    ".section-2",
    { x: 0, duration: 1 },
    0
  )
    .to(
      ".section-3",
      { autoAlpha:1,x: 0, duration: 1 },
      1
    )
    .to(
      ".section-4",
      {autoAlpha:1, y: 0, rotationX: 0, scale: 1, filter: "blur(0px)", duration: 1 },
      2
    );

  const getEnd = () => `+=${Math.max(1, sections.length - 1) * window.innerHeight}`;

  ScrollTrigger.create({
    animation: tl,
    trigger: scrollArea,
    start: "top top",
    end: getEnd,
    scrub: 0.8,
    anticipatePin: 1,
    invalidateOnRefresh: true,
  });

  // Make sure sticky layout stays correct after resize
  ScrollTrigger.addEventListener("refreshInit", () => {
    document.documentElement.style.setProperty("--stack-count", String(sections.length));
  });
  ScrollTrigger.refresh();
})();

