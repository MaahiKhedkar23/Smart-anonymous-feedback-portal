// src/pages/LandingPage.jsx  (replace your current file)
import React, { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "../components/ui/button";
import { Brain, Shield, TrendingUp, Zap, ChevronRight } from "lucide-react";

const blobs = [
  { size: 520, top: -220, left: "10%", bg: "linear-gradient(90deg,#2b6cff,#8a5cff)" , opacity: 0.18 },
  { size: 760, top: -360, left: "50%", bg: "linear-gradient(90deg,#00d4ff,#6bffb8)" , opacity: 0.08 },
  { size: 420, top: 120, left: "75%", bg: "linear-gradient(90deg,#ff7ac1,#7a6bff)" , opacity: 0.06 },
];

const featureData = [
  { icon: <Brain className="w-12 h-12 text-blue-300 mx-auto mb-3" />, title: "AI-Generated Forms", desc: "Smart templates adapt to your needs" },
  { icon: <TrendingUp className="w-12 h-12 text-cyan-300 mx-auto mb-3" />, title: "Deep Insights", desc: "Sentiment analysis & trends" },
  { icon: <Zap className="w-12 h-12 text-yellow-300 mx-auto mb-3" />, title: "Instant Setup", desc: "No manual configuration needed" },
  { icon: <Shield className="w-12 h-12 text-emerald-300 mx-auto mb-3" />, title: "100% Anonymous", desc: "Privacy-first design" },
];

const LandingPage = () => {
  const navigate = useNavigate();
  const heroRef = useRef(null);
  const cardRefs = useRef([]);

  // mouse parallax for hero blobs (medium intensity)
  useEffect(() => {
    const el = heroRef.current;
    if (!el) return;
    const handleMove = (e) => {
      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const relX = (e.clientX - cx) / rect.width; // -0.5 .. 0.5+
      const relY = (e.clientY - cy) / rect.height;
      // transform each blob differently
      const blobsEls = el.querySelectorAll("[data-blob]");
      blobsEls.forEach((b, i) => {
        const depth = (i + 1) * 10; // change to tweak intensity
        const tx = relX * depth * (i % 2 === 0 ? -1 : 1);
        const ty = relY * depth * (i % 3 === 0 ? -1 : 1);
        b.style.transform = `translate3d(${tx}px, ${ty}px, 0) scale(${1 + i * 0.02})`;
      });
    };

    const handleLeave = () => {
      const blobsEls = el.querySelectorAll("[data-blob]");
      blobsEls.forEach((b) => {
        b.style.transform = "";
      });
    };

    window.addEventListener("mousemove", handleMove);
    window.addEventListener("mouseleave", handleLeave);
    return () => {
      window.removeEventListener("mousemove", handleMove);
      window.removeEventListener("mouseleave", handleLeave);
    };
  }, []);

  // card tilt on mouse move (medium)
  useEffect(() => {
    const onMove = (e) => {
      cardRefs.current.forEach((card) => {
        if (!card) return;
        const rect = card.getBoundingClientRect();
        const px = (e.clientX - (rect.left + rect.width / 2)) / rect.width;
        const py = (e.clientY - (rect.top + rect.height / 2)) / rect.height;
        const rotateX = (py * 8) * -1; // tilt intensity (reduce for subtle)
        const rotateY = (px * 12);
        card.style.transform = `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateZ(8px)`;
        card.style.boxShadow = `${-rotateY * 1.5}px ${Math.abs(rotateX) * 1.5}px 40px rgba(2,6,23,0.65)`;
      });
    };
    const onLeave = () => {
      cardRefs.current.forEach((card) => {
        if (!card) return;
        card.style.transform = "";
        card.style.boxShadow = "";
      });
    };
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseleave", onLeave);
    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseleave", onLeave);
    };
  }, []);

  return (
    <div className="min-h-screen bg-[#071022] text-white relative overflow-hidden">

      {/* background radial & rings layer */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#081026] via-[#060817] to-[#020203] z-0"></div>
      <div className="absolute inset-0 bg-rings z-0"></div>

      {/* Blobs (hero background) */}
      <div ref={heroRef} className="absolute inset-0 z-10 pointer-events-none">
        {blobs.map((b, i) => (
          <div
            key={i}
            data-blob
            className="blob"
            style={{
              width: b.size,
              height: b.size,
              top: b.top,
              left: b.left,
              background: b.bg,
              opacity: b.opacity,
              borderRadius: "45%",
              transform: "translate3d(0,0,0) scale(1)",
              zIndex: i + 1,
            }}
          />
        ))}
      </div>

      {/* Navbar (content unchanged) */}
      <nav className="fixed top-0 w-full bg-black/30 backdrop-blur-md border-b border-white/8 z-40">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <Brain className="w-8 h-8 text-blue-300" />
            <span className="text-xl font-bold">FeedbackAI</span>
          </div>

          <div className="flex gap-3">
            <Button variant="ghost" onClick={() => navigate("/login")} className="text-white/90 hover:bg-white/6">Sign In</Button>
            <Button onClick={() => navigate("/register")} className="bg-blue-500 hover:bg-blue-600">Get Started</Button>
          </div>
        </div>
      </nav>

      {/* HERO (same content & copy) */}
      <section className="pt-28 pb-20 px-6 relative z-20">
        <div className="max-w-7xl mx-auto text-center">
          <div className="inline-block mb-4 px-4 py-2 bg-white/4 border border-white/6 rounded-full backdrop-blur-sm">
            <span className="text-sm font-medium text-blue-300">AI-Powered Feedback Intelligence</span>
          </div>

          <h1 className="text-6xl font-bold mb-6 leading-tight">
            Smart Anonymous
            <br />
            <span className="bg-gradient-to-r from-blue-300 via-green-300 to-yellow-300 bg-clip-text text-transparent">
              Feedback Portal
            </span>
          </h1>

          <p className="text-xl text-white/70 mb-8 max-w-2xl mx-auto">
            Generate customized feedback forms — get insights, not just responses.
            <br />
            AI-driven analysis for actionable improvements.
          </p>

          <div className="flex flex-wrap gap-4 justify-center">
            <Button
              size="lg"
              variant="outline"
              onClick={() => navigate("/feedback")}
              className="text-lg px-8 py-6 border-white/20 text-white hover:border-emerald-300 hover:text-emerald-300"
            >
              Submit Feedback
            </Button>
            <Button
              size="lg"
              onClick={() => navigate("/create")}
              className="bg-blue-500 hover:bg-blue-600 text-lg px-8 py-6 cta-sweep"
            >
              Create Feedback Form <ChevronRight className="ml-2 w-5 h-5" />
            </Button>

            <Button
              size="lg"
              variant="outline"
              onClick={() => navigate("/dashboard")}
              className="text-lg px-8 py-6 border-white/20 text-white hover:border-blue-400 hover:text-blue-400"
            >
              View Dashboard
            </Button>
          </div>
        </div>

        {/* Feature cards container (glass frame) */}
        <div className="mt-20 relative max-w-7xl mx-auto">
          <div className="relative glassy-frame p-8">
            <div className="grid grid-cols-4 gap-6">
              {featureData.map((f, i) => (
                <div
                  key={i}
                  ref={(el) => (cardRefs.current[i] = el)}
                  className="feature-card tilt p-6 rounded-xl"
                  style={{
                    background: "linear-gradient(180deg, rgba(255,255,255,0.02), rgba(255,255,255,0.01))",
                    border: "1px solid rgba(255,255,255,0.06)",
                    animationDelay: `${i * 300}ms`,
                  }}
                >
                  <div className="text-center">
                    {f.icon}
                    <h3 className="font-semibold text-lg mb-1">{f.title}</h3>
                    <p className="text-sm text-white/60">{f.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Privacy section (unchanged content, styled) */}
     <section className="py-20 px-6 relative z-20">
  <div className="max-w-5xl mx-auto text-center">
    <h2 className="text-4xl font-bold mb-4">Your Voice Matters — Your Identity Doesn't</h2>
    <p className="text-lg text-white/70 mb-12">
      Built with privacy and security at the core
    </p>

    <div className="grid grid-cols-3 gap-8">

      {/* Card 1 — BLUE */}
      <div className="p-8 glow-card glow-blue bg-white/2 rounded-xl border border-white/10 backdrop-blur-md">
        <Shield className="w-10 h-10 text-blue-300 mx-auto mb-4" />
        <h3 className="font-semibold text-lg mb-2">Anonymity</h3>
        <p className="text-white/60 text-sm">Zero tracking, no personal data stored</p>
      </div>

      {/* Card 2 — GREEN */}
      <div className="p-8 glow-card glow-green bg-white/2 rounded-xl border border-white/10 backdrop-blur-md">
        <Brain className="w-10 h-10 text-green-300 mx-auto mb-4" />
        <h3 className="font-semibold text-lg mb-2">Encryption</h3>
        <p className="text-white/60 text-sm">End-to-end encrypted responses</p>
      </div>

      {/* Card 3 — PURPLE */}
      <div className="p-8 glow-card glow-purple bg-white/2 rounded-xl border border-white/10 backdrop-blur-md">
        <TrendingUp className="w-10 h-10 text-purple-300 mx-auto mb-4" />
        <h3 className="font-semibold text-lg mb-2">Secure Database</h3>
        <p className="text-white/60 text-sm">Industry-standard security protocols</p>
      </div>

    </div>
  </div>
</section>


      {/* Footer */}
      <footer className="py-8 px-6 text-center text-white/60 relative z-20">
        <div className="max-w-7xl mx-auto">
          <p>
            Developed by <span className="font-semibold text-white">Maahi Khedkar | Aditya Singh</span>
          </p>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
