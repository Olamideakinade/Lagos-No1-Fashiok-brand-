import { gsap } from "gsap";
import ScrollTrigger from "gsap/ScrollTrigger";
import Swiper from "swiper";
import { Pagination, Autoplay, EffectFade } from "swiper/modules";
import { IG_CONFIG } from "./config.js";

/* Init GSAP */
gsap.registerPlugin(ScrollTrigger);

/* Mobile nav toggle */
const toggle = document.querySelector(".nav-toggle");
const menu = document.querySelector(".nav-menu");
toggle?.addEventListener("click", () => menu.classList.toggle("open"));

/* Hero Swiper */
const heroSwiper = new Swiper(".hero-swiper", {
  modules: [Pagination, Autoplay, EffectFade],
  effect: "fade",
  fadeEffect: { crossFade: true },
  loop: true,
  autoplay: { delay: 4500, disableOnInteraction: false },
  speed: 900,
  pagination: { el: ".swiper-pagination", clickable: true },
  on: {
    init() { syncHeroMedia(this); },
    slideChangeTransitionStart() { syncHeroMedia(this); }
  }
});

/* Ensure all videos autoplay on load */
function ensureAutoplay() {
  document.querySelectorAll("video").forEach(v => {
    v.muted = true; v.playsInline = true;
    const p = v.play(); if (p?.catch) p.catch(()=>{});
  });
}
ensureAutoplay(); window.addEventListener("load", ensureAutoplay);

/* Smooth reveals */
document.querySelectorAll(".section, .card, .assurance-row li, .ig-card").forEach((el) => {
  el.classList.add("reveal-up");
  ScrollTrigger.create({
    trigger: el,
    start: "top 85%",
    onEnter: () => el.classList.add("revealed")
  });
});

/* Instagram Feed - requires a token. Falls back gracefully if unavailable */
async function loadInstagram() {
  const wrap = document.getElementById("ig-swiper-wrapper");
  if (!wrap) return;

  const token = IG_CONFIG?.INSTAGRAM_BASIC_DISPLAY_TOKEN;
  if (!token) return;

  try {
    const url = `https://graph.instagram.com/me/media?fields=id,media_type,media_url,thumbnail_url,permalink&limit=12&access_token=${encodeURIComponent(token)}`;
    const res = await fetch(url);
    if (!res.ok) throw new Error("IG fetch failed");
    const data = await res.json();
    const posts = (data?.data || []).slice(0, 10);

    wrap.innerHTML = "";
    posts.forEach(p => {
      const slide = document.createElement("div");
      slide.className = "swiper-slide";
      const a = document.createElement("a");
      a.href = p.permalink;
      a.target = "_blank";
      a.rel = "noopener";
      a.className = "ig-card";

      if (p.media_type === "VIDEO") {
        const v = document.createElement("video");
        v.src = p.media_url;
        v.playsInline = true;
        v.muted = true;
        v.autoplay = true;
        v.loop = true;
        a.appendChild(v);
      } else {
        const img = document.createElement("img");
        img.src = p.media_url || p.thumbnail_url;
        img.alt = "Instagram post";
        a.appendChild(img);
      }
      slide.appendChild(a);
      wrap.appendChild(slide);
    });
    igSwiper && igSwiper.update();
  } catch (e) {
    console.warn("Instagram load error:", e);
  }
}
loadInstagram();

// Hero intro text animation
gsap.to(".hero-title .line-1", { x: 0, opacity: 1, duration: 1, ease: "power3.out", delay: 0.2 });
gsap.to(".hero-title .line-2", { y: 0, opacity: 1, duration: 1, ease: "power3.out", delay: 0.45 });

// Cursor-follow spark particles (hero)
const sparkCanvas = document.querySelector(".spark-canvas");
if (sparkCanvas) {
  const ctx = sparkCanvas.getContext("2d");
  let W, H, particles=[], mouse={x:0,y:0};
  const resize=()=>{ W=sparkCanvas.width= sparkCanvas.offsetWidth; H=sparkCanvas.height= sparkCanvas.offsetHeight; };
  resize(); addEventListener("resize", resize);
  const spawn=(x,y)=>{ for(let i=0;i<6;i++) particles.push({x,y,vx:(Math.random()-0.5)*1.2,vy:(Math.random()-0.8)*1.2,a:1,r:1+Math.random()*1.5}); };
  sparkCanvas.closest(".hero")?.addEventListener("mousemove",(e)=>{ const r=sparkCanvas.getBoundingClientRect(); mouse.x=e.clientX-r.left; mouse.y=e.clientY-r.top; spawn(mouse.x,mouse.y); },{passive:true});
  const loop=()=>{ ctx.clearRect(0,0,W,H); particles=particles.filter(p=>p.a>0.03); particles.forEach(p=>{ p.x+=p.vx; p.y+=p.vy; p.vy+=0.01; p.a*=0.96; ctx.globalAlpha=p.a; ctx.fillStyle="#d4af37"; ctx.beginPath(); ctx.arc(p.x,p.y,p.r,0,6.28); ctx.fill(); }); requestAnimationFrame(loop); };
  loop();
}

// Split section reveal
gsap.from(".split-left .section-title, .split-left .section-subtext", {
  scrollTrigger: { trigger: ".split", start: "top 80%" },
  y: 18, opacity: 0, duration: .8, ease: "power2.out", stagger: 0.12
});
gsap.from(".about-video", { scrollTrigger:{trigger:".split", start:"top 80%"}, scale:1.06, opacity:0, duration:1, ease:"power2.out" });

// Product cards stagger + overlay handled by CSS
gsap.utils.toArray(".products .card").forEach((el, i) => {
  gsap.from(el, { scrollTrigger:{ trigger: el, start: "top 85%" }, y: 24, opacity: 0, duration:.6, ease:"power2.out", delay: i*0.05 });
});

// Fashion marquee infinite scroll
const marqueeTracks = document.querySelectorAll(".marquee-track");
if (marqueeTracks.length) {
  marqueeTracks.forEach((t, i) => gsap.to(t, { xPercent: i ? -200 : -100, repeat: -1, ease: "none", duration: 20 }));
}

// Assurance micro-animations on enter
document.querySelectorAll(".assurance-row li").forEach((li) => {
  ScrollTrigger.create({ trigger: li, start: "top 85%", onEnter: () => li.classList.add("anim-in") });
});

// Instagram carousel
let igSwiper;
function initIgSwiper() {
  const el = document.querySelector(".ig-swiper");
  if (!el) return;
  igSwiper = new Swiper(".ig-swiper", {
    modules: [Pagination, Autoplay],
    slidesPerView: 2.2,
    spaceBetween: 12,
    breakpoints: { 900: { slidesPerView: 5, spaceBetween: 14 } },
    loop: true,
    autoplay: { delay: 2000, disableOnInteraction: false },
    pagination: { el: ".ig-pagination", clickable: true }
  });
  el.addEventListener("mouseenter", () => igSwiper.autoplay.stop());
  el.addEventListener("mouseleave", () => igSwiper.autoplay.start());
}
initIgSwiper();

// Enhance nav hover glow (via box-shadow on menu links)
document.querySelectorAll(".nav-menu a").forEach(a=>{
  a.addEventListener("mouseenter",()=>a.style.boxShadow="0 8px 18px rgba(212,175,55,0.25)");
  a.addEventListener("mouseleave",()=>a.style.boxShadow="none");
});

// Minor navbar shadow on scroll
const navbar = document.querySelector(".navbar");
window.addEventListener("scroll", () => {
  navbar.classList.toggle("shrink", (window.scrollY || 0) > 10);
});

document.querySelectorAll(".card").forEach((card) => {
  const tilt = (e) => {
    const r = card.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    gsap.to(card, { rotateY: x * 8, rotateX: -y * 8, scale: 1.02, duration: 0.25, ease: "power2.out" });
  };
  card.addEventListener("pointermove", tilt, { passive: true });
  card.addEventListener("pointerleave", () => gsap.to(card, { rotateY: 0, rotateX: 0, scale: 1, duration: 0.3 }), { passive: true });
});

document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener("click", (e) => {
    const id = a.getAttribute("href");
    if (id.length > 1) { e.preventDefault(); document.querySelector(id)?.scrollIntoView({ behavior: "smooth", block: "start" }); }
  });
});

function syncHeroMedia(sw) {
  document.querySelectorAll(".hero video").forEach(v => { v.pause(); v.currentTime = v.currentTime; });
  const active = sw.slides[sw.activeIndex]?.querySelector("video");
  if (active) { active.muted = true; active.playsInline = true; active.play().catch(()=>{}); }
}