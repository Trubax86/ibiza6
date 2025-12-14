import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ShoppingBag, 
  Wrench, 
  MapPin, 
  CreditCard, 
  Users, 
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Settings,
  Instagram,
  Facebook,
  Info,
  X,
  Bike,
  UtensilsCrossed,
  Building2,
  Shield,
  Sparkles,
  Car,
  Anchor,
  LogIn
} from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';

const WelcomeStandalone: React.FC = () => {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);
  const [showInfo, setShowInfo] = useState(false);
  const [logoLoaded, setLogoLoaded] = useState(false);
  const [showContent, setShowContent] = useState(false);

  // Slide data with translations
  const slides = [
    {
      id: 1,
      title: t.welcome.slideForYou,
      subtitle: t.welcome.slideForYouSubtitle,
      description: t.welcome.slideForYouDesc,
      features: [
        { icon: UtensilsCrossed, label: t.welcome.featureFoodDelivery, color: 'text-orange-500' },
        { icon: Wrench, label: t.welcome.featureProServices, color: 'text-emerald-500' },
        { icon: Car, label: t.welcome.featureCarRental, color: 'text-blue-500' },
        { icon: Anchor, label: t.welcome.featureBoatRental, color: 'text-cyan-500' },
      ],
      bgGradient: 'from-blue-500 via-blue-600 to-indigo-700',
      accentColor: 'blue'
    },
    {
      id: 2,
      title: t.welcome.slideWorkWithUs,
      subtitle: t.welcome.slideWorkWithUsSubtitle,
      description: t.welcome.slideWorkWithUsDesc,
      features: [
        { icon: Bike, label: t.welcome.featureBecomeRider, color: 'text-amber-500' },
        { icon: UtensilsCrossed, label: t.welcome.featureRegisterRestaurant, color: 'text-red-500' },
        { icon: Wrench, label: t.welcome.featureOfferServices, color: 'text-green-500' },
        { icon: Building2, label: t.welcome.featureRentProperty, color: 'text-purple-500' },
      ],
      bgGradient: 'from-emerald-500 via-teal-600 to-cyan-700',
      accentColor: 'emerald'
    },
    {
      id: 3,
      title: t.welcome.slideAccount,
      subtitle: t.welcome.slideAccountSubtitle,
      description: t.welcome.slideAccountDesc,
      features: [
        { icon: Users, label: t.welcome.featureUserProfile, color: 'text-blue-500' },
        { icon: Settings, label: t.welcome.featureSettings, color: 'text-gray-500' },
        { icon: CreditCard, label: t.welcome.featurePayments, color: 'text-violet-500' },
        { icon: Shield, label: t.welcome.featureSecurity, color: 'text-rose-500' },
      ],
      bgGradient: 'from-violet-500 via-purple-600 to-fuchsia-700',
      accentColor: 'violet'
    },
    {
      id: 4,
      title: 'IBIZA AT YOUR SERVICE',
      subtitle: t.welcome.slideServiceSubtitle || 'Your island, your way',
      description: 'NO QUESTIONS, ONLY SOLUTIONS',
      features: [
        { icon: Sparkles, label: t.welcome.featureFast || 'Fast & Reliable', color: 'text-yellow-400' },
        { icon: Shield, label: t.welcome.featureTrusted || 'Trusted Partners', color: 'text-emerald-400' },
        { icon: MapPin, label: t.welcome.featureLocal || 'Local Experts', color: 'text-cyan-400' },
        { icon: Users, label: t.welcome.featureCommunity || 'Community First', color: 'text-pink-400' },
      ],
      bgGradient: 'from-amber-500 via-orange-600 to-red-700',
      accentColor: 'amber'
    }
  ];

  // Auto-advance slides
  useEffect(() => {
    const timer = setInterval(() => {
      if (!isAnimating) {
        nextSlide();
      }
    }, 6000);
    return () => clearInterval(timer);
  }, [currentSlide, isAnimating]);

  // Initial animation
  useEffect(() => {
    const timer = setTimeout(() => {
      setShowContent(true);
    }, 500);
    return () => clearTimeout(timer);
  }, []);

  const nextSlide = () => {
    if (isAnimating) return;
    setIsAnimating(true);
    setCurrentSlide((prev) => (prev + 1) % slides.length);
    setTimeout(() => setIsAnimating(false), 500);
  };

  const prevSlide = () => {
    if (isAnimating) return;
    setIsAnimating(true);
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
    setTimeout(() => setIsAnimating(false), 500);
  };

  const goToSlide = (index: number) => {
    if (isAnimating || index === currentSlide) return;
    setIsAnimating(true);
    setCurrentSlide(index);
    setTimeout(() => setIsAnimating(false), 500);
  };

  const handleContinue = () => {
    // Mark welcome as seen so UserSetup skips it
    localStorage.setItem('welcomeSeen', 'true');
    navigate('/auth');
  };

  const slide = slides[currentSlide];

  return (
    <div className={`min-h-screen bg-gradient-to-br ${slide.bgGradient} transition-all duration-700 relative overflow-hidden`}>
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-64 h-64 bg-white/10 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-20 right-10 w-80 h-80 bg-white/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-white/5 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s' }} />
        
        {/* Floating icons */}
        <div className="absolute top-[15%] left-[10%] text-white/20 animate-bounce" style={{ animationDuration: '3s' }}>
          <Sparkles className="w-8 h-8" />
        </div>
        <div className="absolute top-[25%] right-[15%] text-white/20 animate-bounce" style={{ animationDuration: '4s', animationDelay: '1s' }}>
          <MapPin className="w-10 h-10" />
        </div>
        <div className="absolute bottom-[30%] left-[8%] text-white/20 animate-bounce" style={{ animationDuration: '3.5s', animationDelay: '0.5s' }}>
          <ShoppingBag className="w-6 h-6" />
        </div>
      </div>

      {/* Main content */}
      <div className="relative z-10 min-h-screen flex flex-col">
        {/* Header */}
        <header className="p-4 flex justify-between items-center">
          <button 
            onClick={() => setShowInfo(true)}
            className="p-2 rounded-full bg-white/20 hover:bg-white/30 transition-colors"
          >
            <Info className="w-5 h-5 text-white" />
          </button>
          
          {/* Social Links */}
          <div className="flex gap-2">
            <a 
              href="https://instagram.com/ibizaatyourservice" 
              target="_blank" 
              rel="noopener noreferrer"
              className="p-2 rounded-full bg-white/20 hover:bg-white/30 transition-colors hover:scale-110 transform"
            >
              <Instagram className="w-5 h-5 text-white" />
            </a>
            <a 
              href="https://tiktok.com/@ibizaatyourservice" 
              target="_blank" 
              rel="noopener noreferrer"
              className="p-2 rounded-full bg-white/20 hover:bg-white/30 transition-colors hover:scale-110 transform"
            >
              <svg className="w-5 h-5 text-white" viewBox="0 0 24 24" fill="currentColor">
                <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z"/>
              </svg>
            </a>
            <a 
              href="https://facebook.com/ibizaatyourservice" 
              target="_blank" 
              rel="noopener noreferrer"
              className="p-2 rounded-full bg-white/20 hover:bg-white/30 transition-colors hover:scale-110 transform"
            >
              <Facebook className="w-5 h-5 text-white" />
            </a>
          </div>
        </header>

        {/* Logo Section - Splash style */}
        <div className={`flex-shrink-0 flex justify-center py-6 transition-all duration-1000 ${showContent ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-10'}`}>
          <div className="relative">
            <div 
              className="absolute inset-0 rounded-full blur-2xl animate-pulse scale-125" 
              style={{ 
                background: 'radial-gradient(ellipse at center, rgba(255,255,255,0.5) 0%, rgba(255,255,255,0.2) 40%, transparent 70%)',
                borderRadius: '50%'
              }} 
            />
            <img 
              src="/WELLCOME.png" 
              alt="Ibiza At Your Service" 
              className={`relative w-64 h-64 md:w-80 md:h-80 object-contain drop-shadow-2xl transition-all duration-700 ${logoLoaded ? 'scale-100 opacity-100' : 'scale-90 opacity-0'}`}
              onLoad={() => setLogoLoaded(true)}
            />
          </div>
        </div>

        {/* Slide Content */}
        <div className={`flex-1 flex flex-col items-center justify-center px-6 transition-all duration-700 ${showContent ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
          <div 
            key={currentSlide}
            className="text-center max-w-lg animate-fadeIn"
          >
            {/* Slide badge */}
            <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm px-4 py-2 rounded-full mb-4">
              <span className="text-white/80 text-sm font-medium">{slide.title}</span>
            </div>

            {/* Slide title */}
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-3 animate-slideUp">
              {slide.subtitle}
            </h2>

            {/* Slide description */}
            <p className="text-white/80 text-lg mb-8 animate-slideUp" style={{ animationDelay: '0.1s' }}>
              {slide.description}
            </p>

            {/* Feature icons */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
              {slide.features.map((feature, index) => (
                <div 
                  key={index}
                  className="bg-white/10 backdrop-blur-sm rounded-2xl p-4 hover:bg-white/20 transition-all duration-300 transform hover:scale-105 animate-slideUp"
                  style={{ animationDelay: `${0.2 + index * 0.1}s` }}
                >
                  <div className="w-12 h-12 mx-auto mb-2 bg-white rounded-xl flex items-center justify-center shadow-lg">
                    <feature.icon className={`w-6 h-6 ${feature.color}`} />
                  </div>
                  <span className="text-white text-sm font-medium">{feature.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Navigation */}
        <div className="flex-shrink-0 px-6 pb-8">
          {/* Slide indicators */}
          <div className="flex justify-center gap-2 mb-6">
            {slides.map((_, index) => (
              <button
                key={index}
                onClick={() => goToSlide(index)}
                className={`h-2 rounded-full transition-all duration-300 ${
                  index === currentSlide 
                    ? 'w-8 bg-white' 
                    : 'w-2 bg-white/40 hover:bg-white/60'
                }`}
              />
            ))}
          </div>

          {/* Navigation buttons */}
          <div className="flex items-center justify-between gap-4 max-w-lg mx-auto">
            <button
              onClick={prevSlide}
              className="p-3 rounded-full bg-white/20 hover:bg-white/30 transition-colors"
            >
              <ChevronLeft className="w-6 h-6 text-white" />
            </button>

            <button
              onClick={handleContinue}
              className="flex-1 bg-white text-gray-900 py-4 px-8 rounded-2xl font-bold text-lg shadow-xl hover:shadow-2xl transform hover:scale-[1.02] transition-all duration-300 flex items-center justify-center gap-3"
            >
              <LogIn className="w-5 h-5" />
              {t.welcome.loginRegister}
              <ArrowRight className="w-5 h-5" />
            </button>

            <button
              onClick={nextSlide}
              className="p-3 rounded-full bg-white/20 hover:bg-white/30 transition-colors"
            >
              <ChevronRight className="w-6 h-6 text-white" />
            </button>
          </div>
        </div>
      </div>

      {/* Info Dialog */}
      {showInfo && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl animate-slideUp">
            <div className="flex justify-between items-start mb-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center">
                  <Info className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="font-bold text-gray-900">{t.welcome.infoTitle}</h3>
                  <p className="text-sm text-gray-500">{t.welcome.infoVersion} 1.0.0</p>
                </div>
              </div>
              <button 
                onClick={() => setShowInfo(false)}
                className="p-2 rounded-full hover:bg-gray-100 transition-colors"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            <div className="space-y-4 text-sm text-gray-600">
              <p>
                {t.welcome.infoDescription}
              </p>
              
              <div className="bg-gray-50 rounded-xl p-4">
                <h4 className="font-semibold text-gray-900 mb-2">{t.welcome.infoContacts}</h4>
                <p>📧 info@ibizaatyourservice.com</p>
                <p>📍 Ibiza, Isole Baleari, Spagna</p>
              </div>

              <div className="bg-blue-50 rounded-xl p-4">
                <h4 className="font-semibold text-blue-900 mb-2">{t.welcome.infoFollowUs}</h4>
                <div className="flex gap-3">
                  <a href="https://instagram.com/ibizaatyourservice" target="_blank" rel="noopener noreferrer" className="text-pink-600 hover:underline">Instagram</a>
                  <a href="https://tiktok.com/@ibizaatyourservice" target="_blank" rel="noopener noreferrer" className="text-gray-900 hover:underline">TikTok</a>
                  <a href="https://facebook.com/ibizaatyourservice" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">Facebook</a>
                </div>
              </div>

              <p className="text-center text-gray-400 text-xs pt-2">
                {t.welcome.infoCopyright}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* CSS Animations */}
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fadeIn {
          animation: fadeIn 0.5s ease-out forwards;
        }
        .animate-slideUp {
          animation: slideUp 0.6s ease-out forwards;
        }
      `}</style>
    </div>
  );
};

export default WelcomeStandalone;
