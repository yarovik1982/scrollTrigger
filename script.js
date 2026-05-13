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
         { autoAlpha: 1, x: 0, duration: 1 },
         1
      )
      .to(
         ".section-4",
         { autoAlpha: 1, y: 0, rotationX: 0, scale: 1, filter: "blur(0px)", duration: 1 },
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

   const section2Scroller = document.querySelector(".section-2 .section__content");
   let section2Triggers = [];
   let section2WheelCleanup = null;

   const killSection2Triggers = () => {
      section2Triggers.forEach((t) => t.kill());
      section2Triggers = [];
   };

   const killSection2WheelSmoother = () => {
      if (section2WheelCleanup) section2WheelCleanup();
      section2WheelCleanup = null;
   };

   const setupWheelSmoother = (el) => {
      const state = { y: el.scrollTop };
      let tween = null;

      const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
      const maxScroll = () => Math.max(0, el.scrollHeight - el.clientHeight);

      const onWheel = (e) => {
         const deltaY = e.deltaY || 0;
         if (!deltaY) return;

         const max = maxScroll();
         const canUp = el.scrollTop > 0;
         const canDown = el.scrollTop < max;
         const wantsDown = deltaY > 0;
         const wantsUp = deltaY < 0;

         if ((wantsDown && !canDown) || (wantsUp && !canUp)) return;

         e.preventDefault();

         const next = clamp(el.scrollTop + deltaY, 0, max);
         state.y = el.scrollTop;

         if (tween) tween.kill();
         tween = gsap.to(state, {
            y: next,
            duration: 0.45,
            ease: "expo.out",
            overwrite: true,
            onUpdate: () => {
               el.scrollTop = state.y;
               ScrollTrigger.update();
            },
         });
      };

      el.addEventListener("wheel", onWheel, { passive: false });
      return () => {
         if (tween) tween.kill();
         el.removeEventListener("wheel", onWheel);
      };
   };

   const initSection2ScrollAnimations = () => {
      killSection2Triggers();
      killSection2WheelSmoother();
      if (!section2Scroller) return;

      const isOverflowing = section2Scroller.scrollHeight > section2Scroller.clientHeight + 1;
      const items = gsap.utils.toArray(".section-2 .section__content > *");

      if (!isOverflowing || items.length === 0) {
         gsap.set(items, { clearProps: "transform,opacity,filter" });
         return;
      }

      section2WheelCleanup = setupWheelSmoother(section2Scroller);

      items.forEach((el, idx) => {
         const fromX = idx % 2 === 0 ? "-100%" : "100%";
         gsap.set(el, { x: fromX, autoAlpha: 0, willChange: "transform,opacity" });

         section2Triggers.push(
            gsap.to(el, {
               autoAlpha: 1,
               x: 0,
               ease: "power2.out",
               scrollTrigger: {
                  scroller: section2Scroller,
                  trigger: el,
                  start: "top 85%",
                  end: "top 55%",
                  scrub: true,
                  invalidateOnRefresh: true,
               },
            }).scrollTrigger
         );
      });

      ScrollTrigger.refresh();
   };

   initSection2ScrollAnimations();
   window.addEventListener("resize", () => {
      initSection2ScrollAnimations();
   });

   ScrollTrigger.addEventListener("refreshInit", () => {
      document.documentElement.style.setProperty("--stack-count", String(sections.length));
   });
   ScrollTrigger.refresh();
})();
