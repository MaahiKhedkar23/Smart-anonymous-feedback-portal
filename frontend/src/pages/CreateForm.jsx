import { useNavigate } from "react-router-dom";
import { Button } from "../components/ui/button";
import { sectors } from "../mock";
import { Brain, ArrowLeft } from "lucide-react";
import * as Icons from "lucide-react";
import { useEffect, useRef } from "react";

const CreateForm = () => {
  const navigate = useNavigate();
  const cardRefs = useRef([]);

  const handleSectorClick = (sectorId) => {
    navigate(`/builder/${sectorId}`);
  };

  const getIcon = (iconName) => {
    const IconComponent = Icons[iconName];
    return IconComponent ? <IconComponent className="w-10 h-10" /> : null;
  };

  useEffect(() => {
    const onMove = (e) => {
      cardRefs.current.forEach((card) => {
        if (!card) return;
        const rect = card.getBoundingClientRect();
        const px = (e.clientX - (rect.left + rect.width / 2)) / rect.width;
        const py = (e.clientY - (rect.top + rect.height / 2)) / rect.height;
        const rotateX = (py * 6) * -1;
        const rotateY = px * 10;

        card.style.transform = `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateZ(0)`;
        card.style.willChange = "transform";
      });
    };

    const onLeave = () => {
      cardRefs.current.forEach((card) => {
        if (card) {
          card.style.transform = "";
          card.style.willChange = "";
        }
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
    <div className="min-h-screen bg-[#060a18] text-white relative overflow-hidden">

      {/* Background gradient + rings (matches landing) */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#0b1125] via-[#070b17] to-[#02030a]"></div>
      <div className="absolute inset-0 bg-rings pointer-events-none"></div>

      {/* Navbar */}
      <nav className="fixed top-0 w-full bg-black/30 backdrop-blur-md border-b border-white/10 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <Brain className="w-8 h-8 text-blue-300" />
            <span className="text-xl font-bold text-white">FeedbackAI</span>
          </div>
          <div className="flex gap-3">
            <Button variant="ghost" onClick={() => navigate('/dashboard')} className="text-white hover:text-blue-300">
              Dashboard
            </Button>
            <Button
              variant="outline"
              onClick={() => {
                localStorage.removeItem('user');
                navigate('/');
              }}
              className="border-white/20 text-white hover:border-red-400 hover:text-red-400"
            >
              Logout
            </Button>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="pt-28 pb-16 px-6 relative z-20">
        <div className="max-w-6xl mx-auto">

          <Button
            variant="ghost"
            onClick={() => navigate('/dashboard')}
            className="mb-6 text-white/70 hover:text-white hover:bg-white/10"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Dashboard
          </Button>

          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold text-white mb-4">Choose Your Sector</h1>
            <p className="text-lg text-white/60">Select a sector to generate a customized feedback form</p>
          </div>

          {/* Sector Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {sectors.map((sector, index) => {
              // detect glow color from "sector.color"
              const glow =
                (sector.color && sector.color.includes('blue')) ? 'sector-glow-blue' :
                (sector.color && sector.color.includes('green')) ? 'sector-glow-green' :
                (sector.color && sector.color.includes('purple')) ? 'sector-glow-purple' :
                (sector.color && sector.color.includes('amber')) ? 'sector-glow-amber' : 'sector-glow-default';

              return (
                <div
                  key={sector.id}
                  onClick={() => handleSectorClick(sector.id)}
                  className="cursor-pointer group"
                >
                  <div
                    ref={(el) => (cardRefs.current[index] = el)}
                    className={`sector-card ${glow} bg-white/5 rounded-2xl p-8 backdrop-blur-lg transition-transform duration-300`}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => { if (e.key === 'Enter') handleSectorClick(sector.id); }}
                    style={{ transformStyle: "preserve-3d", willChange: "transform" }}
                  >
                    <div
                      className={`w-16 h-16 rounded-xl bg-gradient-to-r ${sector.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}
                      aria-hidden
                    >
                      <div className="text-white">{getIcon(sector.icon)}</div>
                    </div>

                    <h3 className="text-xl font-bold text-white mb-1">
                      {sector.name}
                    </h3>
                    <p className="text-sm text-white/60">{sector.description}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CreateForm;
