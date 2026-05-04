import { motion } from 'framer-motion';
import { ArrowLeft, Star, Eye, Sunrise, Sunset } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { GlassPanel } from '../components/ui/GlassPanel';
import { useGeolocation } from '../hooks/useGeolocation';

const PLANET_VISIBILITY = [
  { name: 'Mercury', visible: true, riseTime: '5:30 AM', setTime: '6:45 PM', magnitude: 0.2, constellation: 'Pisces' },
  { name: 'Venus', visible: true, riseTime: '4:15 AM', setTime: '3:30 PM', magnitude: -4.2, constellation: 'Aquarius' },
  { name: 'Mars', visible: true, riseTime: '8:00 PM', setTime: '6:00 AM', magnitude: 1.1, constellation: 'Gemini' },
  { name: 'Jupiter', visible: true, riseTime: '6:30 PM', setTime: '5:00 AM', magnitude: -2.5, constellation: 'Taurus' },
  { name: 'Saturn', visible: false, riseTime: '7:00 AM', setTime: '5:30 PM', magnitude: 0.8, constellation: 'Aquarius' },
];

export const SkyTonightPage = () => {
  const navigate = useNavigate();
  const location = useGeolocation();
  
  return (
    <div className="relative w-full h-full min-h-screen overflow-x-hidden flex flex-col pt-24 pb-16">
      <div className="max-w-5xl mx-auto w-full px-6">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-gold/60 hover:text-gold transition-colors mb-8 font-display tracking-widest text-base uppercase"
        >
          <ArrowLeft size={16} />
          <span>Back to Cosmos</span>
        </button>
        
        <div className="flex flex-col items-center mb-12 text-center">
          <h1 className="font-display text-3xl md:text-4xl text-gold mb-1 tracking-[0.2em] uppercase">Sky Tonight</h1>
          <p className="font-data text-secondary tracking-[0.4em] uppercase text-base opacity-60">
            {location.city ? `${location.city}, ${location.country}` : 'Your Location'}
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <GlassPanel className="p-6">
            <h2 className="font-display text-lg text-gold tracking-widest uppercase mb-4 flex items-center gap-2">
              <Eye size={18} />
              Visible Planets
            </h2>
            <div className="space-y-3">
              {PLANET_VISIBILITY.map((planet) => (
                <motion.div
                  key={planet.name}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className={`flex items-center justify-between p-3 rounded-lg border ${
                    planet.visible ? 'border-gold/20 bg-gold/5' : 'border-white/10 bg-white/5 opacity-50'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-3 h-3 rounded-full ${planet.visible ? 'bg-gold animate-pulse' : 'bg-secondary'}`} />
                    <div>
                      <span className="font-display text-base tracking-wider text-primary">{planet.name}</span>
                      <span className="block text-base text-secondary font-data">{planet.constellation}</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-data text-gold">mag {planet.magnitude}</span>
                    <span className="block text-base text-secondary font-data">{planet.visible ? 'Visible' : 'Below horizon'}</span>
                  </div>
                </motion.div>
              ))}
            </div>
          </GlassPanel>
          
          <GlassPanel className="p-6">
            <h2 className="font-display text-lg text-gold tracking-widest uppercase mb-4 flex items-center gap-2">
              <Star size={18} />
              Rise & Set Times
            </h2>
            <div className="space-y-4">
              {PLANET_VISIBILITY.map((planet) => (
                <div key={planet.name} className="flex items-center justify-between">
                  <span className="font-data text-base text-primary tracking-wider">{planet.name}</span>
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-1.5">
                      <Sunrise size={12} className="text-solar" />
                      <span className="text-sm font-data text-secondary">{planet.riseTime}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Sunset size={12} className="text-saffron" />
                      <span className="text-sm font-data text-secondary">{planet.setTime}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </GlassPanel>
        </div>
      </div>
    </div>
  );
};

export default SkyTonightPage;
