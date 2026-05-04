import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { GlassPanel } from '../components/ui/GlassPanel';
import { Calendar as CalendarIcon, Loader2 } from 'lucide-react';
import { useMonthlyCalendar } from '../hooks/useAstrology';
import type { Festival, FestivalType } from '../types/festival';

const FIXED_FESTIVALS: { name: string; category: string; month: number; day: number; description: string }[] = [
  { name: 'New Year\'s Day', category: 'national', month: 1, day: 1, description: 'Gregorian calendar new year' },
  { name: 'Makar Sankranti', category: 'hindu', month: 1, day: 14, description: 'Sun transitions to Capricorn' },
  { name: 'Pongal', category: 'hindu', month: 1, day: 15, description: 'Harvest festival of Tamil Nadu' },
  { name: 'Republic Day', category: 'national', month: 1, day: 26, description: 'Constitution of India came into effect' },
  { name: 'Vasant Panchami', category: 'hindu', month: 2, day: 1, description: 'Celebrates goddess Saraswati' },
  { name: 'Maha Shivaratri', category: 'hindu', month: 2, day: 26, description: 'The great night of Shiva' },
  { name: 'Holi', category: 'hindu', month: 3, day: 14, description: 'Festival of colors' },
  { name: 'Eid ul-Fitr', category: 'islamic', month: 3, day: 30, description: 'Festival of Breaking the Fast' },
  { name: 'Ambedkar Jayanti', category: 'national', month: 4, day: 14, description: 'Birth anniversary of Dr. B.R. Ambedkar' },
  { name: 'Baisakhi', category: 'sikh', month: 4, day: 14, description: 'Sikh New Year and harvest festival' },
  { name: 'Buddha Purnima', category: 'hindu', month: 5, day: 12, description: 'Birth, enlightenment, and death of Gautama Buddha' },
  { name: 'Eid al-Adha', category: 'islamic', month: 6, day: 7, description: 'Feast of the Sacrifice' },
  { name: 'Muharram', category: 'islamic', month: 6, day: 26, description: 'Islamic New Year' },
  { name: 'Janmashtami', category: 'hindu', month: 8, day: 16, description: 'Birth of Lord Krishna' },
  { name: 'Independence Day', category: 'national', month: 8, day: 15, description: 'Independence of India' },
  { name: 'Raksha Bandhan', category: 'hindu', month: 8, day: 9, description: 'Festival of sibling love' },
  { name: 'Milad-un-Nabi', category: 'islamic', month: 9, day: 5, description: 'Birth of Prophet Muhammad' },
  { name: 'Gandhi Jayanti', category: 'national', month: 10, day: 2, description: 'Birth anniversary of Mahatma Gandhi' },
  { name: 'Dussehra', category: 'hindu', month: 10, day: 2, description: 'Victory of Lord Rama over Ravana' },
  { name: 'Diwali', category: 'hindu', month: 10, day: 20, description: 'Festival of lights' },
  { name: 'Guru Nanak Jayanti', category: 'sikh', month: 11, day: 5, description: 'Birth of Guru Nanak' },
  { name: 'Christmas', category: 'christian', month: 12, day: 25, description: 'Commemorating the birth of Jesus' },
  { name: 'Guru Gobind Singh Jayanti', category: 'sikh', month: 1, day: 2, description: 'Birth of the tenth Sikh Guru' },
  { name: 'Ashura', category: 'islamic', month: 7, day: 15, description: 'Day of mourning for Imam Hussain' },
  { name: 'Good Friday', category: 'christian', month: 4, day: 18, description: 'Commemorating the crucifixion of Jesus' },
  { name: 'Easter Sunday', category: 'christian', month: 4, day: 20, description: 'Resurrection of Jesus' },
  { name: 'Onam', category: 'hindu', month: 9, day: 5, description: 'Harvest festival of Kerala' },
  { name: 'Ganesh Chaturthi', category: 'hindu', month: 8, day: 27, description: 'Birth of Lord Ganesha' },
  { name: 'Karwa Chauth', category: 'hindu', month: 10, day: 20, description: 'Fasting festival for married women' },
  { name: 'Chhath Puja', category: 'hindu', month: 10, day: 27, description: 'Ancient festival dedicated to the Sun God' },
  { name: 'Gudi Padwa', category: 'hindu', month: 3, day: 30, description: 'Marathi New Year' },
  { name: 'Ugadi', category: 'hindu', month: 3, day: 30, description: 'Telugu and Kannada New Year' },
  { name: 'Ram Navami', category: 'hindu', month: 4, day: 6, description: 'Birth of Lord Rama' },
  { name: 'Akshaya Tritiya', category: 'hindu', month: 4, day: 30, description: 'Auspicious day of eternal prosperity' },
  { name: 'Rath Yatra', category: 'hindu', month: 6, day: 27, description: 'Chariot festival of Lord Jagannath' },
  { name: 'Guru Purnima', category: 'hindu', month: 7, day: 10, description: 'Day to honor spiritual teachers' },
  { name: 'Nag Panchami', category: 'hindu', month: 8, day: 2, description: 'Worship of serpent deities' },
  { name: 'Dhanteras', category: 'hindu', month: 10, day: 18, description: 'First day of Diwali celebrations' },
  { name: 'Bhai Dooj', category: 'hindu', month: 10, day: 22, description: 'Festival celebrating the brother-sister bond' },
  { name: 'Kartik Purnima', category: 'hindu', month: 11, day: 5, description: 'Full moon of Kartik month' },
];

const CATEGORY_BADGE: Record<string, string> = {
  hindu: 'bg-orange-500/10 text-orange-400 border-orange-500/20',
  islamic: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
  christian: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
  sikh: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20',
  national: 'bg-red-500/10 text-red-400 border-red-500/20',
};

export const FestivalsPage = () => {
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [selectedMonth, setSelectedMonth] = useState<number>(new Date().getMonth());
  const currentYear = new Date().getFullYear();
  
  const { data: apiEvents, isLoading } = useMonthlyCalendar(selectedMonth + 1, currentYear);

  const categories = [
    { id: 'all', name: 'All' },
    { id: 'hindu', name: 'Hindu' },
    { id: 'islamic', name: 'Islamic' },
    { id: 'christian', name: 'Christian' },
    { id: 'sikh', name: 'Sikh' },
    { id: 'national', name: 'National' },
  ];

  const months = [
    "January", "February", "March", "April", "May", "June", 
    "July", "August", "September", "October", "November", "December"
  ];

  const combinedFestivals = useMemo(() => {
    const mapped: Festival[] = [];

    if (apiEvents) {
      for (const dayData of apiEvents) {
        for (const festName of dayData.festivals) {
          mapped.push({
            id: `${festName}-${dayData.date.getDate()}-${selectedMonth + 1}-${currentYear}`,
            name: festName,
            nameHindi: '',
            type: 'other' as FestivalType,
            category: 'hindu',
            dateMode: 'tithi-based',
            fixedMonth: selectedMonth + 1,
            fixedDay: dayData.date.getDate(),
            description: `${dayData.tithi} · ${dayData.nakshatra}`,
            significance: 'Calculated via Panchang'
          });
        }
      }
    }

    const fixedForMonth = FIXED_FESTIVALS
      .filter(f => f.month === selectedMonth + 1)
      .map(f => ({
        id: `fixed-${f.name}-${f.day}-${f.month}`,
        name: f.name,
        nameHindi: '',
        type: 'other' as FestivalType,
        category: f.category,
        dateMode: 'fixed' as const,
        fixedMonth: f.month,
        fixedDay: f.day,
        description: f.description,
        significance: 'Fixed date'
      }));

    const all = [...mapped, ...fixedForMonth];
    const seen = new Set<string>();
    const unique = all.filter(f => {
      const key = `${f.name}-${f.fixedDay}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });

    return unique.sort((a, b) => (a.fixedDay || 0) - (b.fixedDay || 0));
  }, [apiEvents, selectedMonth, currentYear]);

  const filteredFestivals = useMemo(() => {
    if (activeCategory === 'all') return combinedFestivals;
    return combinedFestivals.filter(f => f.category === activeCategory);
  }, [activeCategory, combinedFestivals]);

  return (
    <div className="relative w-full h-full min-h-screen overflow-hidden flex flex-col pt-28 pb-4">
      <div className="max-w-7xl mx-auto w-full px-4 flex flex-col h-full">
        
        <div className="flex items-center justify-between mb-3">
          <div>
            <h1 className="font-display text-3xl text-gold tracking-[0.2em] uppercase">The Cosmic Timeline</h1>
            <p className="font-data text-secondary tracking-[0.3em] uppercase text-xs opacity-60">{currentYear} — Sacred Observances</p>
          </div>
        </div>

        <div className="flex flex-wrap justify-center gap-2 mb-4">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={`px-4 py-1 rounded-full border transition-all duration-300 font-display tracking-widest text-xs uppercase
                ${activeCategory === cat.id 
                  ? 'bg-gold/20 border-gold text-gold shadow-[0_0_15px_rgba(230,195,135,0.4)]' 
                  : 'bg-white/5 border-white/10 text-secondary hover:border-white/30'}`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        <div className="flex gap-4 flex-1 min-h-0">
          {/* Month Sidebar */}
          <div className="w-28 shrink-0 flex flex-col gap-1.5 overflow-y-auto pr-1">
            {months.map((month, idx) => (
              <button
                key={month}
                onClick={() => setSelectedMonth(idx)}
                className={`relative px-3 py-2 rounded-lg border transition-all duration-300 font-display tracking-widest text-sm uppercase text-left
                  ${selectedMonth === idx 
                    ? 'bg-gold/10 border-gold/50 text-gold' 
                    : 'bg-white/5 border-white/10 text-secondary hover:border-white/30 hover:bg-white/10'}`}
              >
                {month}
              </button>
            ))}
          </div>

          {/* Festival Grid */}
          <div className="flex-1 min-h-0">
            <GlassPanel className="p-4 h-full flex flex-col relative overflow-hidden">
              {isLoading && (
                <div className="absolute inset-0 bg-void/40 backdrop-blur-sm z-20 flex items-center justify-center gap-3">
                  <Loader2 className="text-gold animate-spin" size={20} />
                  <span className="font-display text-sm text-gold tracking-widest uppercase">Syncing...</span>
                </div>
              )}

              <div className="flex items-center gap-3 mb-3 border-b border-white/10 pb-2 shrink-0">
                <CalendarIcon className="text-gold" size={18} />
                <h2 className="font-display text-xl text-gold tracking-widest uppercase">{months[selectedMonth]} {currentYear}</h2>
                <span className="text-xs text-secondary ml-auto">{filteredFestivals.length} events</span>
              </div>

              <div className="flex-1 overflow-y-auto pr-1">
                <AnimatePresence mode="wait">
                  {filteredFestivals.length > 0 ? (
                    <motion.div
                      key={selectedMonth + activeCategory}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2"
                    >
                      {filteredFestivals.map((fest, idx) => (
                        <motion.div
                          key={fest.id}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: idx * 0.03 }}
                        >
                          <div className="group flex flex-col p-3 rounded-xl bg-white/5 border border-white/5 hover:border-gold/20 transition-all duration-300 h-full">
                            <div className="flex items-center gap-2 mb-2">
                              <div className={`w-8 h-8 rounded-lg flex items-center justify-center bg-white/5 border border-white/10`}>
                                <span className="text-sm font-display text-gold font-bold">{fest.fixedDay}</span>
                              </div>
                              <span className={`text-[9px] px-1.5 py-0.5 rounded border ${CATEGORY_BADGE[fest.category] || CATEGORY_BADGE.hindu}`}>
                                {fest.category}
                              </span>
                            </div>
                            <h3 className="text-sm text-primary font-medium mb-1 leading-tight group-hover:text-gold transition-colors">{fest.name}</h3>
                            <p className="text-xs text-secondary/70 leading-snug flex-1">{fest.description}</p>
                          </div>
                        </motion.div>
                      ))}
                    </motion.div>
                  ) : !isLoading && (
                    <motion.div 
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="flex flex-col items-center justify-center py-16 opacity-40 text-center"
                    >
                      <CalendarIcon size={36} className="mb-2 opacity-20" />
                      <p className="font-display tracking-widest text-sm uppercase">No festivals</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </GlassPanel>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FestivalsPage;
