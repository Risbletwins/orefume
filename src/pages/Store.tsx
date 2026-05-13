import { useState, useEffect, useRef, useMemo } from 'react';
import { motion, AnimatePresence, useScroll, useTransform, useSpring, useMotionValue } from 'motion/react';
import { 
  ShoppingBag, 
  Menu, 
  X, 
  ArrowRight, 
  Leaf, 
  Plane, 
  Droplets,
  Instagram,
  Twitter,
  Facebook,
  Search,
  User,
  ChevronRight,
  Maximize2,
  Minimize2,
  Sparkles
} from 'lucide-react';
import { cn } from '../lib/utils';
import { Logo } from '../components/Logo';
import { supabase } from '../lib/supabase';

// --- Data ---

const PRODUCTS = [
  {
    id: 1,
    name: "Thunder",
    description: "An electric surge of ozone and crushed minerals. Designed for the high-intensity lifestyle.",
    price: "$82.00",
    image: "/images/0209a5a4-6970-446b-9d09-48f5d9d8baf0.png",
    tag: "Best Seller",
    notes: {
      top: "Ozone, Salted Bergamot",
      heart: "Crushed Minerals, Neroli",
      base: "Vetiver, Dark Amber"
    },
    ingredients: "Beeswax, Jojoba Oil, Proprietary Fragrance Blend, Vitamin E.",
    ritual: "Warm a small amount between fingertips. Apply to pulse points: wrists, neck, and behind the ears."
  },
  {
    id: 2,
    name: "Fighter",
    description: "Cold blood orange and smoked cedarwood. For the relentless spirit that never stops.",
    price: "$88.00",
    image: "/images/13a28ef0-59f0-40cd-818d-8b7ff0c97ed5.png",
    tag: "Limited",
    notes: {
      top: "Blood Orange, Black Pepper",
      heart: "Smoked Cedar, Clary Sage",
      base: "Leather, Roasted Tonka"
    },
    ingredients: "Beeswax, Shea Butter, Cold-Pressed Grape Seed Oil, Fragrance.",
    ritual: "Swipe once for a subtle trail, twice for presence. Reapply as the day evolves."
  },
  {
    id: 3,
    name: "Thunder (Refill)",
    description: "Our signature ozone scent in a compostable refill format. Keep the ritual alive.",
    price: "$64.00",
    image: "/images/Firefly_Gemini Flash_seed592850.png",
    notes: {
      top: "Ozone, Salted Bergamot",
      heart: "Crushed Minerals, Neroli",
      base: "Vetiver, Dark Amber"
    },
    ingredients: "Beeswax, Jojoba Oil, Proprietary Fragrance Blend, Vitamin E.",
    ritual: "Gently press out the old vessel and snap the new refill into your Slider."
  },
  {
    id: 4,
    name: "The Founder Slider",
    description: "The original tactile slider. A masterpiece of aerospace-grade engineering.",
    price: "$120.00",
    image: "/images/1f838c6e-0984-4bb9-b2ab-75cc7037c508.png",
    tag: "Iconic",
    notes: {
      top: "None (Hardware)",
      heart: "Precision Machined",
      base: "Obsidian Finish"
    },
    ingredients: "Anodized Aluminum, Magnetic Closure, Obsidian Coating.",
    ritual: "The physical satisfaction of the slide is as much a part of the ritual as the scent itself."
  }
];

const TESTIMONIALS = [
  {
    name: "Sazzad Ahsan",
    role: "Entrepreneur",
    quote: "No complain about orefume also it will sustain longer. The portability is a game changer for my travel schedule."
  },
  {
    name: "Rafayet Rakib",
    role: "Content Creator",
    quote: "Smells are good & it last longer. It fits perfectly in my pocket without the bulk of glass bottles."
  },
  {
    name: "Ayman Sadiq",
    role: "Educator",
    quote: "This is not a regular perfume , this is a new thing. It's a ritual, a tactile experience that liquid can't match."
  }
];

const REASONS = [
  {
    icon: <Leaf className="w-6 h-6" />,
    title: "DESK TO DATE",
    desc: "Compact enough for your smallest pocket. Freshness that follows your rhythm."
  },
  {
    icon: <Plane className="w-6 h-6" />,
    title: "ZERO SPILLAGE",
    desc: "No leaks, no glass, no mess. Completely TSA approved for the modern nomad."
  },
  {
    icon: <Droplets className="w-6 h-6" />,
    title: "LONGER LASTING",
    desc: "Wax-based formula stays on your pulse points longer than alcohol sprays."
  }
];

// --- Components ---

const CustomCursor = () => {
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const springConfig = { damping: 25, stiffness: 200 };
  const cursorX = useSpring(mouseX, springConfig);
  const cursorY = useSpring(mouseY, springConfig);

  const [isHovering, setIsHovering] = useState(false);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
    };

    const handleMouseOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (
        target.tagName.toLowerCase() === 'button' || 
        target.tagName.toLowerCase() === 'a' ||
        target.closest('button') ||
        target.closest('a') ||
        target.classList.contains('cursor-pointer')
      ) {
        setIsHovering(true);
      } else {
        setIsHovering(false);
      }
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseover', handleMouseOver);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseover', handleMouseOver);
    };
  }, [mouseX, mouseY]);

  return (
    <motion.div
      className="fixed top-0 left-0 w-8 h-8 pointer-events-none z-[9999] mix-blend-difference hidden lg:block"
      style={{
        x: cursorX,
        y: cursorY,
        translateX: '-50%',
        translateY: '-50%',
      }}
    >
      <motion.div
        animate={{
          scale: isHovering ? 2.5 : 1,
          opacity: isHovering ? 0.5 : 1,
        }}
        className="w-full h-full border border-brand-gold rounded-full flex items-center justify-center"
      >
        <div className="w-1 h-1 bg-brand-gold rounded-full" />
      </motion.div>
    </motion.div>
  );
};

const CheckoutModal = ({ 
  isOpen, 
  onClose, 
  cart, 
  clearCart 
}: { 
  isOpen: boolean, 
  onClose: () => void, 
  cart: any[], 
  clearCart: () => void 
}) => {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [shipping, setShipping] = useState({
    name: '',
    address: '',
    city: '',
    postal: ''
  });

  const total = useMemo(() => cart.reduce((sum, item) => sum + parseFloat(item.price.replace('$', '')), 0).toFixed(2), [cart]);

  if (!isOpen) return null;

  const handleNext = () => setStep(s => s + 1);

  const handleInitiate = async () => {
    setLoading(true);
    const { error } = await supabase
      .from('orders')
      .insert([{
        customer_name: shipping.name,
        address: shipping.address,
        city: shipping.city,
        postal_code: shipping.postal,
        total_amount: total,
        items: cart.map(item => ({ id: item.id, name: item.name, price: item.price })),
        status: 'pending'
      }]);

    if (error) {
      console.error(error);
      alert('Tribute failed to reach the archives. Please try again.');
      setLoading(false);
    } else {
      setStep(4);
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[120] bg-brand-black/95 flex items-center justify-center p-6 backdrop-blur-md"
      >
        <motion.div 
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          className="glass border border-brand-border w-full max-w-2xl overflow-hidden relative"
        >
          {step < 4 && (
            <button 
              onClick={onClose}
              className="absolute top-6 right-6 text-brand-muted hover:text-brand-gold transition-colors z-10"
            >
              <X className="w-6 h-6" />
            </button>
          )}

          <div className="flex">
             {/* Progress Bar */}
             <div className="w-1 bg-brand-border h-full absolute left-0 top-0">
                <motion.div 
                  initial={{ height: 0 }}
                  animate={{ height: `${(step / 4) * 100}%` }}
                  className="bg-brand-gold w-full shadow-[0_0_15px_rgba(212,175,55,0.5)]"
                />
             </div>

             <div className="flex-1 p-12">
                <AnimatePresence mode="wait">
                   {step === 1 && (
                     <motion.div 
                        key="step1"
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        className="space-y-8"
                     >
                        <div className="space-y-2">
                           <span className="text-[10px] uppercase tracking-[0.4em] text-brand-gold">Step 01</span>
                           <h2 className="font-serif text-4xl text-brand-off-white italic">Review Ritual</h2>
                        </div>
                        <div className="space-y-4 max-h-[40vh] overflow-y-auto pr-4 scrollbar-hide">
                           {cart.map((item, i) => (
                             <div key={i} className="flex justify-between items-center py-4 border-b border-brand-border/50 group">
                                <div className="flex items-center gap-4">
                                   <div className="w-12 h-12 bg-brand-dark-surface border border-brand-border overflow-hidden">
                                      <img src={item.image} alt={item.name} className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-500" />
                                   </div>
                                   <span className="font-serif text-brand-off-white group-hover:text-brand-gold transition-colors">{item.name}</span>
                                </div>
                                <span className="text-brand-gold text-sm tracking-widest">{item.price}</span>
                             </div>
                           ))}
                        </div>
                        <div className="flex justify-between items-end pt-4">
                           <span className="text-[10px] uppercase tracking-[0.3em] text-brand-muted">Sacrifice</span>
                           <span className="text-3xl font-serif text-brand-off-white">${total}</span>
                        </div>
                        <button 
                          onClick={handleNext}
                          className="btn-premium w-full"
                        >
                           Proceed to Vessel Info
                        </button>
                     </motion.div>
                   )}

                   {step === 2 && (
                     <motion.div 
                        key="step2"
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        className="space-y-8"
                     >
                        <div className="space-y-2">
                           <span className="text-[10px] uppercase tracking-[0.4em] text-brand-gold">Step 02</span>
                           <h2 className="font-serif text-4xl text-brand-off-white italic">Vessel Destination</h2>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                           <div className="col-span-2 space-y-1">
                              <label className="text-[9px] uppercase tracking-widest text-brand-muted">Full Name</label>
                              <input 
                                className="w-full bg-transparent border-b border-brand-border py-2 text-brand-off-white focus:outline-none focus:border-brand-gold transition-colors" 
                                placeholder="ANONYMOUS COLLECTOR" 
                                value={shipping.name}
                                onChange={e => setShipping({...shipping, name: e.target.value})}
                              />
                           </div>
                           <div className="col-span-2 space-y-1">
                              <label className="text-[9px] uppercase tracking-widest text-brand-muted">Shipping Address</label>
                              <input 
                                className="w-full bg-transparent border-b border-brand-border py-2 text-brand-off-white focus:outline-none focus:border-brand-gold transition-colors" 
                                placeholder="123 OBSIDIAN WAY, SHADOW DISTRICT" 
                                value={shipping.address}
                                onChange={e => setShipping({...shipping, address: e.target.value})}
                              />
                           </div>
                           <div className="space-y-1">
                              <label className="text-[9px] uppercase tracking-widest text-brand-muted">City</label>
                              <input 
                                className="w-full bg-transparent border-b border-brand-border py-2 text-brand-off-white focus:outline-none focus:border-brand-gold transition-colors" 
                                placeholder="NEW ETHER" 
                                value={shipping.city}
                                onChange={e => setShipping({...shipping, city: e.target.value})}
                              />
                           </div>
                           <div className="space-y-1">
                              <label className="text-[9px] uppercase tracking-widest text-brand-muted">Postal</label>
                              <input 
                                className="w-full bg-transparent border-b border-brand-border py-2 text-brand-off-white focus:outline-none focus:border-brand-gold transition-colors" 
                                placeholder="000000" 
                                value={shipping.postal}
                                onChange={e => setShipping({...shipping, postal: e.target.value})}
                              />
                           </div>
                        </div>
                        <button 
                          onClick={handleNext}
                          disabled={!shipping.name || !shipping.address}
                          className="btn-premium w-full disabled:opacity-30 disabled:pointer-events-none"
                        >
                           Secure The Tribute
                        </button>
                     </motion.div>
                   )}

                   {step === 3 && (
                     <motion.div 
                        key="step3"
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        className="space-y-8"
                     >
                        <div className="space-y-2">
                           <span className="text-[10px] uppercase tracking-[0.4em] text-brand-gold">Step 03</span>
                           <h2 className="font-serif text-4xl text-brand-off-white italic">Secure Tribute</h2>
                        </div>
                        <div className="p-8 bg-brand-dark-surface/50 border border-brand-border space-y-6">
                           <div className="flex justify-between items-center">
                              <div className="flex gap-2">
                                 <div className="w-8 h-5 bg-white/10 rounded" />
                                 <div className="w-8 h-5 bg-white/10 rounded" />
                              </div>
                              <span className="text-[9px] uppercase tracking-widest text-brand-muted italic">Encrypted Connection</span>
                           </div>
                           <div className="space-y-1">
                              <label className="text-[9px] uppercase tracking-widest text-brand-muted">Sigil Number (Card)</label>
                              <input className="w-full bg-transparent border-b border-brand-border py-2 text-brand-off-white focus:outline-none focus:border-brand-gold transition-colors" placeholder="**** **** **** ****" />
                           </div>
                           <div className="grid grid-cols-2 gap-8">
                              <div className="space-y-1">
                                 <label className="text-[9px] uppercase tracking-widest text-brand-muted">Expiry</label>
                                 <input className="w-full bg-transparent border-b border-brand-border py-2 text-brand-off-white focus:outline-none focus:border-brand-gold transition-colors" placeholder="MM/YY" />
                              </div>
                              <div className="space-y-1">
                                 <label className="text-[9px] uppercase tracking-widest text-brand-muted">Rite (CVV)</label>
                                 <input className="w-full bg-transparent border-b border-brand-border py-2 text-brand-off-white focus:outline-none focus:border-brand-gold transition-colors" placeholder="***" />
                              </div>
                           </div>
                        </div>
                        <button 
                          onClick={handleInitiate}
                          disabled={loading}
                          className="btn-premium w-full disabled:opacity-30 disabled:pointer-events-none"
                        >
                           {loading ? 'Initiating Ritual...' : 'Finalize Initiation'}
                        </button>
                     </motion.div>
                   )}

                   {step === 4 && (
                     <motion.div 
                        key="step4"
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="text-center space-y-8 py-12"
                     >
                        <motion.div 
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          transition={{ type: "spring", damping: 12 }}
                          className="w-24 h-24 bg-brand-gold rounded-full flex items-center justify-center mx-auto mb-12 shadow-[0_0_50px_rgba(212,175,55,0.5)]"
                        >
                           <ShoppingBag className="w-10 h-10 text-brand-black" />
                        </motion.div>
                        <div className="space-y-4">
                           <h2 className="font-serif text-5xl text-brand-off-white italic">Ritual Initiated.</h2>
                           <p className="text-brand-muted text-[10px] uppercase tracking-[0.4em] max-w-xs mx-auto leading-relaxed">
                              Your scent journey has begun. Expect your vessel to arrive within 3-5 lunar cycles.
                           </p>
                        </div>
                        <button 
                          onClick={() => {
                            clearCart();
                            onClose();
                          }}
                          className="btn-premium px-12"
                        >
                           Return to Circle
                        </button>
                     </motion.div>
                   )}
                </AnimatePresence>
             </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

const CartPopup = ({ 
  isOpen, 
  onClose, 
  cart, 
  removeFromCart,
  onCheckout
}: { 
  isOpen: boolean, 
  onClose: () => void, 
  cart: any[], 
  removeFromCart: (id: number) => void,
  onCheckout: () => void
}) => {
  const total = useMemo(() => cart.reduce((sum, item) => sum + parseFloat(item.price.replace('$', '')), 0).toFixed(2), [cart]);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-[70] bg-brand-black/20"
          />
          <motion.div 
            initial={{ opacity: 0, x: 20, scale: 0.95 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 20, scale: 0.95 }}
            className="fixed top-24 right-6 md:right-12 w-[calc(100vw-3rem)] max-w-sm glass z-[80] p-8 shadow-2xl flex flex-col"
          >
            <div className="flex justify-between items-center mb-8">
              <div className="space-y-1">
                <h2 className="font-serif text-2xl text-brand-off-white italic">Your Ritual</h2>
                <p className="text-[8px] uppercase tracking-[0.3em] text-brand-muted">The Selection Archives</p>
              </div>
              <button onClick={onClose} className="text-brand-off-white hover:text-brand-gold transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="max-h-[50vh] overflow-y-auto space-y-6 scrollbar-hide">
              {cart.length === 0 ? (
                <div className="py-20 flex flex-col items-center justify-center text-center space-y-6">
                  <div className="w-16 h-16 rounded-full border border-brand-border flex items-center justify-center opacity-20">
                    <ShoppingBag className="w-6 h-6 text-brand-muted" />
                  </div>
                  <p className="text-[10px] uppercase tracking-[0.3em] text-brand-muted font-light">Empty Ritual.</p>
                </div>
              ) : (
                cart.map((item, index) => (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    key={`${item.id}-${index}`} 
                    className="flex gap-6 group"
                  >
                    <div className="w-20 h-20 bg-brand-dark-surface border border-brand-border overflow-hidden flex-shrink-0 relative">
                      <img src={item.image} alt={item.name} className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-700 group-hover:scale-110" />
                      <div className="absolute inset-0 bg-brand-gold/5 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                    <div className="flex-1 flex flex-col justify-between py-1">
                      <div className="flex justify-between items-start gap-4">
                        <h4 className="font-serif text-lg text-brand-off-white group-hover:text-brand-gold transition-colors">{item.name}</h4>
                        <button 
                          onClick={() => removeFromCart(index)}
                          className="text-brand-muted hover:text-brand-gold transition-colors"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <p className="text-[11px] uppercase tracking-widest text-brand-gold font-bold">{item.price}</p>
                    </div>
                  </motion.div>
                ))
              )}
            </div>

            {cart.length > 0 && (
              <div className="pt-8 mt-8 border-t border-brand-border space-y-6">
                <div className="flex justify-between items-end">
                  <span className="text-[10px] uppercase tracking-[0.4em] text-brand-muted">Sacrifice Total</span>
                  <span className="text-2xl font-serif text-brand-off-white">${total}</span>
                </div>
                <button 
                  onClick={onCheckout}
                  className="btn-premium w-full"
                >
                  Initiate Checkout
                </button>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

const Navbar = ({ cartCount, onCartClick }: { cartCount: number, onCartClick: () => void }) => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <nav className={cn(
      "fixed top-0 left-0 w-full z-[100] transition-all duration-700",
      scrolled ? "bg-brand-black/80 backdrop-blur-xl py-4 border-b border-brand-border" : "bg-transparent py-10"
    )}>
      <div className="container mx-auto px-6 md:px-12 flex items-center justify-between">
        <div className="hidden lg:flex items-center gap-12 text-[9px] uppercase tracking-[0.4em] font-medium text-brand-off-white/70">
          <a href="#shop" className="hover-gold">Collections</a>
          <a href="#alchemy" className="hover-gold">The Alchemy</a>
          <a href="#about" className="hover-gold">The Ritual</a>
          <a href="#philosophy" className="hover-gold">Philosophy</a>
        </div>

        <div className="flex-1 flex justify-center">
          <a href="/" className="hover:opacity-70 transition-all flex items-center gap-4 group">
            <Logo className="w-10 h-10 text-brand-gold group-hover:rotate-[360deg] transition-transform duration-1000" />
            <span className="font-serif text-2xl tracking-[0.3em] uppercase hidden sm:block">Orefume</span>
          </a>
        </div>

        <div className="flex items-center gap-8">
          <button className="hidden md:block text-brand-off-white/70 hover:text-brand-gold transition-colors">
            <Search className="w-4 h-4" />
          </button>
          <button onClick={onCartClick} className="relative group flex items-center gap-3">
            <span className="text-[9px] uppercase tracking-[0.4em] font-medium text-brand-off-white/70 group-hover:text-brand-gold transition-colors">Cart</span>
            <div className="relative">
              <ShoppingBag className="w-4 h-4 text-brand-off-white/70 group-hover:text-brand-gold transition-colors" />
              {cartCount > 0 && (
                <motion.span 
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  key={cartCount}
                  className="absolute -top-1 -right-2 w-3.5 h-3.5 bg-brand-gold text-brand-black text-[7px] font-bold rounded-full flex items-center justify-center shadow-[0_0_10px_rgba(212,175,55,0.5)]" 
                >
                  {cartCount}
                </motion.span>
              )}
            </div>
          </button>
          <button onClick={() => setMobileMenu(true)} className="lg:hidden text-brand-off-white">
            <Menu className="w-6 h-6" />
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobileMenu && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed inset-0 bg-brand-black z-[110] p-8 flex flex-col"
          >
            <div className="flex justify-between items-center mb-20">
              <div className="flex items-center gap-3 text-brand-gold">
                <Logo className="w-10 h-10" />
                <span className="font-serif text-xl tracking-[0.2em] uppercase">Orefume</span>
              </div>
              <button onClick={() => setMobileMenu(false)} className="text-brand-off-white">
                <X className="w-8 h-8" />
              </button>
            </div>
            <div className="flex-1 flex flex-col justify-center gap-10 text-center text-brand-off-white">
              <a href="#shop" className="font-serif text-5xl italic hover:text-brand-gold transition-colors" onClick={() => setMobileMenu(false)}>Collections</a>
              <a href="#alchemy" className="font-serif text-5xl italic hover:text-brand-gold transition-colors" onClick={() => setMobileMenu(false)}>The Alchemy</a>
              <a href="#about" className="font-serif text-5xl italic hover:text-brand-gold transition-colors" onClick={() => setMobileMenu(false)}>The Ritual</a>
              <a href="#philosophy" className="font-serif text-5xl italic hover:text-brand-gold transition-colors" onClick={() => setMobileMenu(false)}>Philosophy</a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

const Hero = ({ onInitiate }: { onInitiate: () => void }) => {
  const containerRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end start"]
  });

  const textY = useTransform(scrollYProgress, [0, 1], ["0%", "40%"]);
  const imageY = useTransform(scrollYProgress, [0, 1], ["0%", "-20%"]);
  const opacity = useTransform(scrollYProgress, [0, 0.6], [1, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], [1, 1.1]);

  return (
    <section ref={containerRef} className="relative min-h-screen flex items-center pt-20 overflow-hidden bg-brand-black border-b border-brand-border">
      {/* Dynamic Background */}
      <motion.div 
        style={{ scale, opacity }}
        className="absolute inset-0 z-0"
      >
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full bg-[radial-gradient(circle_at_center,rgba(212,175,55,0.08)_0%,transparent_70%)]" />
        <div className="absolute top-0 left-0 w-full h-full opacity-20 bg-[url('https://www.transparenttextures.com/patterns/asfalt-dark.png')]" />
      </motion.div>
      
      <div className="container mx-auto px-6 md:px-12 grid grid-cols-1 lg:grid-cols-12 gap-0 items-stretch min-h-[85vh] relative z-10">
        <motion.div
          style={{ y: textY, opacity }}
          className="lg:col-span-5 flex flex-col justify-center lg:border-r border-brand-border lg:pr-16 py-16 lg:py-24 text-center lg:text-left items-center lg:items-start"
        >
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1 }}
            className="flex items-center gap-4 mb-6"
          >
            <span className="w-8 h-px bg-brand-gold" />
            <span className="text-[10px] uppercase tracking-[0.6em] text-brand-gold font-bold italic">
              Signature Series
            </span>
          </motion.div>
          
          <motion.h1 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.5, ease: [0.16, 1, 0.3, 1] }}
            className="font-serif text-6xl md:text-8xl lg:text-[10rem] tracking-tight leading-[0.85] text-brand-off-white mb-10"
          >
            Smoked <br /> 
            <span className="italic gold-gradient">Santal</span>
          </motion.h1>
          
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
            className="max-w-md text-sm lg:text-base text-brand-muted leading-relaxed mb-12 font-light hidden sm:block uppercase tracking-tighter opacity-80"
          >
            A weightless ritual of scent. Encased in a hand-polished obsidian vessel, our signature solid perfume melts into the skin, revealing layers of ancient resins.
          </motion.p>
          
          <div className="flex items-end gap-8 mb-16 justify-center lg:justify-start">
            <motion.div 
               initial={{ opacity: 0 }}
               animate={{ opacity: 1 }}
               transition={{ delay: 1 }}
               className="text-3xl lg:text-4xl font-light tracking-tight text-brand-off-white"
            >
              $82.00
            </motion.div>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.1 }}
              className="text-[10px] text-brand-muted uppercase tracking-[0.4em] mb-1.5 border-b border-brand-gold/20 pb-1"
            >
              30g / 1.05 oz
            </motion.div>
          </div>
          
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.2 }}
            className="w-full max-w-xs lg:max-w-none"
          >
            <button 
              onClick={onInitiate}
              className="btn-premium w-full lg:w-auto px-16 py-6"
            >
              Initiate The Ritual
            </button>
          </motion.div>
        </motion.div>

        <motion.div
          style={{ y: imageY }}
          className="lg:col-span-4 relative flex items-center justify-center bg-brand-dark-surface/30 overflow-hidden group border-r border-brand-border py-20 lg:py-0"
        >
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.03)_0%,transparent_70%)]" />
          
          <div className="relative group p-12 lg:p-4">
            <motion.div 
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 2, ease: [0.16, 1, 0.3, 1] }}
              className="w-72 h-72 md:w-96 md:h-96 rounded-full shadow-[0_0_150px_rgba(212,175,55,0.1)] border border-white/5 flex items-center justify-center relative overflow-hidden group-hover:border-brand-gold/20 transition-colors duration-1000"
            >
               <div className="absolute inset-0 bg-gradient-to-br from-brand-black via-transparent to-brand-black" />
               <img 
                src="/images/0209a5a4-6970-446b-9d09-48f5d9d8baf0.png" 
                alt="Product"
                className="absolute inset-0 w-full h-full object-contain scale-[0.65] group-hover:scale-[0.75] transition-all duration-[2.5s] ease-out drop-shadow-[0_20px_50px_rgba(0,0,0,0.8)]"
              />
            </motion.div>
            
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.5 }}
              className="absolute -bottom-20 left-0 w-full text-center space-y-2"
            >
              <div className="text-[12px] uppercase tracking-[0.8em] text-brand-gold font-bold">Sculpted Experience</div>
              <div className="text-[9px] text-brand-muted uppercase tracking-[0.4em] italic opacity-60">Alcohol-Free / TSA Approved</div>
            </motion.div>
          </div>
        </motion.div>

        <motion.div
           style={{ y: textY, opacity }}
          className="lg:col-span-3 flex flex-col justify-between p-10 lg:p-12 py-24"
        >
          <div className="space-y-20">
            {[
              { label: "Top Notes", main: "Cardamom", sub: "Wild Violet", active: true },
              { label: "Heart Notes", main: "Iris root", sub: "Ancient Papyrus", active: false },
              { label: "Base Notes", main: "Amber", sub: "Sandalwood", active: false }
            ].map((note, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 1.5 + (i * 0.1) }}
                className={cn("border-l-2 pl-8 transition-colors duration-700", note.active ? "border-brand-gold" : "border-white/5")}
              >
                <div className="text-[9px] uppercase tracking-[0.6em] text-brand-muted mb-3 font-bold">{note.label}</div>
                <div className="text-3xl font-serif italic text-brand-off-white mb-1">{note.main}</div>
                <div className="text-xl font-serif text-brand-muted/70">{note.sub}</div>
              </motion.div>
            ))}
          </div>

          <div className="pt-16 border-t border-brand-border space-y-6">
             <div className="flex justify-between items-center text-[9px] uppercase tracking-[0.5em] text-brand-muted font-bold">
                <span>Intensity Profile</span>
                <span className="text-brand-gold">0.75</span>
             </div>
             <div className="w-full h-[2px] bg-white/5 relative">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: "75%" }}
                  transition={{ duration: 2.5, delay: 2, ease: [0.16, 1, 0.3, 1] }}
                  className="absolute top-0 left-0 h-full bg-brand-gold shadow-[0_0_15px_rgba(212,175,55,0.8)]"
                />
             </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

const AlchemySection = () => {
  return (
    <section id="alchemy" className="py-40 bg-brand-dark-surface border-y border-brand-border overflow-hidden relative">
      <div className="absolute top-0 right-0 w-1/2 h-full bg-[radial-gradient(circle_at_100%_0%,rgba(212,175,55,0.03)_0%,transparent_70%)]" />
      
      <div className="container mx-auto px-6 md:px-12 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-32 items-center">
          <div className="space-y-16">
             <div className="space-y-6">
                <div className="flex items-center gap-4">
                  <span className="text-[10px] uppercase tracking-[0.6em] text-brand-gold font-bold">The Process</span>
                  <div className="flex-1 h-px bg-brand-gold/20" />
                </div>
                <h2 className="font-serif text-6xl md:text-8xl text-brand-off-white leading-tight">The Art of <br /> <span className="italic gold-gradient">Solid Alchemy</span></h2>
             </div>
             <div className="space-y-12">
                {[
                  { num: "01.", title: "Botanical Extraction", desc: "We source rare resins and essential oils from protected estates, extracted at peak potency." },
                  { num: "02.", title: "Wax Infusion", desc: "Slow-melted beeswax and organic jojoba oil create a molecular cage that preserves scent for hours." },
                  { num: "03.", title: "Hand Casting", desc: "Each vessel is hand-poured in small batches, ensuring no two rituals are identical." }
                ].map((item, i) => (
                  <motion.div 
                    key={i}
                    initial={{ opacity: 0, x: -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.2 }}
                    viewport={{ once: true }}
                    className="flex gap-10 group cursor-default"
                  >
                     <div className="text-brand-gold font-serif text-3xl italic opacity-50 group-hover:opacity-100 transition-opacity duration-500">{item.num}</div>
                     <div className="space-y-3">
                        <h4 className="text-brand-off-white font-bold text-sm uppercase tracking-[0.3em] group-hover:text-brand-gold transition-colors">{item.title}</h4>
                        <p className="text-brand-muted text-xs leading-relaxed max-w-sm uppercase tracking-tighter opacity-60 group-hover:opacity-100 transition-opacity duration-700">{item.desc}</p>
                     </div>
                  </motion.div>
                ))}
             </div>
          </div>
          <div className="relative">
             <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              transition={{ duration: 1.5 }}
              viewport={{ once: true }}
              className="aspect-square border border-brand-border p-6 relative group"
             >
                <div className="absolute inset-0 bg-brand-gold/5 opacity-20 group-hover:opacity-40 transition-opacity duration-1000" />
                <div className="w-full h-full overflow-hidden border border-white/5">
                  <img 
                    src="/images/wmremove-transformed.png" 
                    alt="Alchemy Process"
                    className="w-full h-full object-cover grayscale opacity-40 group-hover:grayscale-0 group-hover:opacity-100 group-hover:scale-110 transition-all duration-[2s] ease-out"
                  />
                </div>
                
                {/* Decorative Frame */}
                <div className="absolute -top-3 -left-3 w-12 h-12 border-t-2 border-l-2 border-brand-gold/30" />
                <div className="absolute -bottom-3 -right-3 w-12 h-12 border-b-2 border-r-2 border-brand-gold/30" />
             </motion.div>
             
             <motion.div 
               animate={{ rotate: 360 }}
               transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
               className="absolute -bottom-16 -right-16 w-56 h-56 border border-brand-gold/10 rounded-full flex items-center justify-center hidden md:flex"
             >
                <div className="absolute inset-0 border border-brand-gold/5 rounded-full scale-110" />
                <div className="text-[9px] uppercase tracking-[0.6em] text-brand-gold/60 whitespace-nowrap animate-pulse">Hand Crafted — Artisanal Batch — Limited Release —</div>
             </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
};


const ProductDetailModal = ({ 
  product, 
  isOpen, 
  onClose, 
  addToCart 
}: { 
  product: any, 
  isOpen: boolean, 
  onClose: () => void, 
  addToCart: (p: any) => void 
}) => {
  if (!product) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-[120] bg-brand-black/90 backdrop-blur-xl"
          />
          <motion.div 
            initial={{ opacity: 0, y: 50, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 50, scale: 0.95 }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="fixed inset-4 md:inset-10 lg:inset-20 z-[130] bg-brand-black border border-brand-border overflow-hidden shadow-2xl flex flex-col lg:flex-row"
          >
            <button 
              onClick={onClose}
              className="absolute top-8 right-8 z-10 text-brand-muted hover:text-brand-gold transition-all hover:rotate-90 duration-500"
            >
              <X className="w-8 h-8" />
            </button>

            <div className="w-full lg:w-1/2 h-[45vh] lg:h-full relative overflow-hidden bg-brand-dark-surface border-b lg:border-b-0 lg:border-r border-brand-border flex items-center justify-center p-16">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(212,175,55,0.05)_0%,transparent_70%)]" />
              <motion.img 
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 1 }}
                src={product.image} 
                alt={product.name}
                className="w-full h-full object-contain relative z-10 drop-shadow-[0_30px_60px_rgba(0,0,0,0.8)]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-brand-black/80 to-transparent lg:hidden" />
              <div className="absolute bottom-10 left-10 lg:hidden z-20 space-y-2">
                 <h2 className="font-serif text-5xl text-brand-off-white italic">{product.name}</h2>
                 <p className="text-brand-gold font-bold tracking-[0.4em] text-lg">{product.price}</p>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-10 lg:p-20 space-y-16 scrollbar-hide">
              <div className="hidden lg:block space-y-6">
                 <div className="flex items-center gap-4">
                   <span className="text-[10px] uppercase tracking-[0.6em] text-brand-muted font-bold">The Collection</span>
                   <div className="w-12 h-px bg-brand-gold/30" />
                 </div>
                 <h2 className="font-serif text-7xl text-brand-off-white">{product.name}</h2>
                 <p className="text-3xl text-brand-gold font-light italic tracking-[0.3em]">{product.price}</p>
              </div>

              <div className="space-y-10">
                 <div className="flex items-center gap-3">
                   <Sparkles className="w-4 h-4 text-brand-gold" />
                   <h4 className="text-[12px] uppercase tracking-[0.5em] text-brand-gold font-bold">The Scent Architecture</h4>
                 </div>
                 <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
                    {[
                      { label: "Top Notes", val: product.notes.top },
                      { label: "Heart Notes", val: product.notes.heart },
                      { label: "Base Notes", val: product.notes.base }
                    ].map((n, i) => (
                      <div key={i} className="space-y-3 group cursor-default">
                         <p className="text-[10px] text-brand-muted uppercase tracking-[0.4em] font-bold group-hover:text-brand-gold transition-colors">{n.label}</p>
                         <p className="font-serif text-2xl text-brand-off-white italic">{n.val}</p>
                      </div>
                    ))}
                 </div>
              </div>

              <div className="space-y-8">
                 <h4 className="text-[12px] uppercase tracking-[0.5em] text-brand-gold font-bold">The Alchemy</h4>
                 <p className="text-brand-muted text-sm lg:text-base leading-relaxed max-w-2xl font-light uppercase tracking-tighter opacity-80">
                    {product.description}
                 </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-16 pt-12 border-t border-brand-border">
                 <div className="space-y-6">
                    <h5 className="text-[11px] uppercase tracking-[0.4em] text-brand-off-white font-bold">The Ritual</h5>
                    <p className="text-sm text-brand-muted leading-relaxed italic font-light">{product.ritual}</p>
                 </div>
                 <div className="space-y-6">
                    <h5 className="text-[11px] uppercase tracking-[0.4em] text-brand-off-white font-bold">Ingredients</h5>
                    <p className="text-[11px] text-brand-muted leading-relaxed uppercase tracking-widest opacity-60 font-medium">{product.ingredients}</p>
                 </div>
              </div>

              <div className="pt-12 flex flex-col sm:flex-row gap-8">
                 <button 
                  onClick={() => {
                    addToCart(product);
                    onClose();
                  }}
                  className="btn-premium flex-1 py-7"
                 >
                    Initiate Ritual
                 </button>
                 <button className="flex-1 py-7 border border-white/5 text-brand-off-white text-[10px] font-bold uppercase tracking-[0.6em] hover:bg-white/5 transition-all">
                    Find In Store
                 </button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

const ProductCard = ({ product, addToCart, onOpenDetails }: { product: any, addToCart: (p: any) => void, onOpenDetails: (p: any) => void }) => {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="group relative"
    >
      <div className={cn(
        "aspect-[4/5] overflow-hidden mb-8 relative transition-all duration-1000 border border-brand-border group-hover:border-brand-gold bg-brand-dark-surface cursor-pointer flex items-center justify-center p-10"
      )}
      onClick={() => onOpenDetails(product)}
      >
        {product.tag && (
          <div className="absolute top-6 left-6 z-20">
            <span className="bg-brand-gold text-brand-black text-[9px] font-bold uppercase tracking-[0.3em] px-3 py-1.5 shadow-lg">
              {product.tag}
            </span>
          </div>
        )}
        
        {/* Quick Add Button */}
        <button 
          onClick={(e) => {
            e.stopPropagation();
            addToCart(product);
          }}
          className="absolute bottom-8 right-8 z-30 w-14 h-14 rounded-full bg-brand-black border border-brand-gold/30 flex items-center justify-center text-brand-gold hover:bg-brand-gold hover:text-brand-black transition-all duration-500 shadow-2xl md:opacity-0 md:group-hover:opacity-100 md:translate-y-6 md:group-hover:translate-y-0"
        >
          <ShoppingBag className="w-5 h-5" />
        </button>

        <div className="absolute inset-0 bg-gradient-to-tr from-brand-black/20 via-transparent to-brand-black/20 opacity-0 group-hover:opacity-100 transition-opacity duration-1000" />
        
        <img 
          src={product.image} 
          alt={product.name}
          className="w-full h-full object-contain transition-all duration-[2s] group-hover:scale-110 group-hover:rotate-2 drop-shadow-[0_20px_40px_rgba(0,0,0,0.6)]"
          referrerPolicy="no-referrer"
        />
        
        <div className="absolute bottom-0 left-0 w-full p-8 translate-y-full md:group-hover:translate-y-0 transition-transform duration-700 bg-brand-black/60 backdrop-blur-xl border-t border-brand-border hidden md:block">
          <div className="flex justify-between items-center">
            <span className="text-[10px] uppercase tracking-[0.4em] text-brand-gold font-bold">Add to Ritual</span>
            <ChevronRight className="w-4 h-4 text-brand-gold" />
          </div>
        </div>
      </div>
      
      <div className="space-y-3 cursor-pointer" onClick={() => onOpenDetails(product)}>
        <div className="flex flex-col gap-2">
          <div className="flex justify-between items-end">
            <h3 className="font-serif text-3xl text-brand-off-white font-light group-hover:text-brand-gold transition-colors duration-500">{product.name}</h3>
            <span className="text-[11px] uppercase tracking-[0.3em] text-brand-gold font-bold italic mb-1.5">{product.price}</span>
          </div>
          <div className="w-full h-px bg-brand-border group-hover:bg-brand-gold/30 transition-colors duration-1000" />
        </div>
        <p className="text-[10px] text-brand-muted line-clamp-2 leading-relaxed font-light tracking-widest uppercase opacity-70 group-hover:opacity-100 transition-opacity duration-700">
          {product.description}
        </p>
      </div>
    </motion.div>
  );
};

const ProductSection = ({ products, addToCart, onOpenDetails }: { products: any[], addToCart: (p: any) => void, onOpenDetails: (p: any) => void }) => {
  return (
    <section id="shop" className="py-40 container mx-auto px-6 md:px-12 bg-brand-black">
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-28 gap-10">
        <div className="space-y-8">
          <div className="flex items-center gap-4">
            <span className="text-[10px] uppercase tracking-[0.6em] text-brand-muted font-bold">Curated Blends</span>
            <div className="w-12 h-px bg-brand-gold/20" />
          </div>
          <h2 className="font-serif text-6xl md:text-8xl text-brand-off-white leading-[0.9]">The Signature <br /> <span className="italic font-normal gold-gradient">Archives</span></h2>
        </div>
        <button className="flex items-center gap-6 group text-brand-off-white pb-2 border-b border-brand-border hover:border-brand-gold transition-all duration-700">
          <span className="text-[10px] uppercase tracking-[0.5em] font-bold group-hover:text-brand-gold">Full Catalogues</span>
          <ArrowRight className="w-4 h-4 group-hover:translate-x-2 transition-transform" />
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-x-12 gap-y-24">
        {products.map((p, i) => (
          <motion.div
            key={p.id}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.2, delay: i * 0.1, ease: [0.16, 1, 0.3, 1] }}
            viewport={{ once: true, margin: "-100px" }}
          >
            <ProductCard product={p} addToCart={addToCart} onOpenDetails={openDetails} />
          </motion.div>
        ))}
      </div>
    </section>
  );
};

const AboutSection = () => {
  return (
    <section id="about" className="py-40 relative overflow-hidden bg-brand-black">
      <div className="absolute top-1/2 left-0 w-full h-px bg-gradient-to-r from-transparent via-brand-gold/10 to-transparent" />
      
      <div className="container mx-auto px-6 md:px-12 grid grid-cols-1 lg:grid-cols-2 gap-32 items-center">
        <div className="grid grid-cols-2 gap-8">
          <motion.div 
            initial={{ opacity: 0, y: 60 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.5 }}
            viewport={{ once: true }}
            className="aspect-[4/5] overflow-hidden border border-brand-border mt-20 relative group"
          >
             <div className="absolute inset-0 bg-brand-gold/5 opacity-0 group-hover:opacity-20 transition-opacity z-10" />
             <img 
               src="/images/Gemini_Generated_Image_f6dtnkf6dtnkf6dt.png" 
               alt="Wax Texture" 
               className="w-full h-full object-cover transition-transform duration-[3s] group-hover:scale-125 grayscale group-hover:grayscale-0"
               referrerPolicy="no-referrer"
             />
          </motion.div>
          <motion.div 
            initial={{ opacity: 0, y: -60 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.5, delay: 0.2 }}
            viewport={{ once: true }}
            className="aspect-[4/5] overflow-hidden border border-brand-border relative group"
          >
             <div className="absolute inset-0 bg-brand-gold/5 opacity-0 group-hover:opacity-20 transition-opacity z-10" />
             <img 
               src="/images/Gemini_Generated_Image_47nsm47nsm47nsm4 (1)-clean.png" 
               alt="Slider Mechanism" 
               className="w-full h-full object-cover transition-transform duration-[3s] group-hover:scale-125 grayscale group-hover:grayscale-0"
               referrerPolicy="no-referrer"
             />
          </motion.div>
        </div>

        <div className="space-y-20">
          <div className="space-y-10 text-center lg:text-left">
            <div className="flex items-center gap-4 justify-center lg:justify-start">
              <span className="text-[11px] uppercase tracking-[0.8em] text-brand-gold font-bold italic">The Ritual</span>
              <div className="w-12 h-px bg-brand-gold/30" />
            </div>
            <h2 className="font-serif text-5xl md:text-7xl leading-[0.9] text-brand-off-white">Redefining <br /> <span className="italic font-normal gold-gradient">Application</span></h2>
            <p className="text-sm lg:text-base text-brand-muted leading-relaxed font-light max-w-xl tracking-wide hidden sm:block uppercase tracking-tighter opacity-80">
              Traditional liquid perfumes are bulky, prone to leakage, and often contain harsh synthetic alcohols. Orefume creates a concentrated, wax-based formula that melts into your pulse points, ensuring the scent lives with you, not just on you.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-16">
            {REASONS.map((r, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, x: 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.2 }}
                viewport={{ once: true }}
                className="space-y-6 group"
              >
                <div className="w-12 h-[2px] bg-brand-gold/30 group-hover:w-full transition-all duration-1000 group-hover:bg-brand-gold" />
                <div className="space-y-4 text-center lg:text-left">
                  <div className="flex items-center gap-4 justify-center lg:justify-start mb-2">
                    <div className="text-brand-gold opacity-50 group-hover:opacity-100 transition-opacity">{r.icon}</div>
                    <h4 className="font-serif text-2xl text-brand-off-white font-light italic group-hover:text-brand-gold transition-colors">{r.title}</h4>
                  </div>
                  <p className="text-[10px] lg:text-[11px] text-brand-muted leading-relaxed uppercase tracking-[0.2em] font-medium opacity-60 group-hover:opacity-100 transition-opacity">{r.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

const Footer = () => {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('loading');
    
    const { error } = await supabase
      .from('subscribers')
      .insert([{ email }]);

    if (error) {
      console.error(error);
      setStatus('error');
    } else {
      setStatus('success');
      setEmail('');
    }
  };

  return (
    <footer className="pt-40 pb-16 bg-brand-black text-brand-off-white border-t border-brand-border relative overflow-hidden">
      <div className="absolute bottom-0 left-0 w-full h-1/2 bg-[radial-gradient(circle_at_50%_100%,rgba(212,175,55,0.05)_0%,transparent_70%)]" />
      
      <div className="container mx-auto px-6 md:px-12 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-20 mb-32">
          <div className="lg:col-span-2 space-y-16">
            <h2 className="font-serif text-5xl md:text-7xl font-light italic gold-gradient">Join the Circle</h2>
            <p className="text-brand-muted max-w-md text-sm uppercase tracking-[0.4em] leading-relaxed font-light opacity-80">
              Subscribe for exclusive early access to scent drops, artisanal stories, and secret offers from the Orefume laboratories.
            </p>
            
            {status === 'success' ? (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-center gap-4 text-brand-gold text-[11px] uppercase tracking-[0.5em] font-bold"
              >
                <Sparkles className="w-5 h-5" />
                <span>Welcome to the Circle.</span>
              </motion.div>
            ) : (
              <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-8 max-w-xl">
                <input 
                  type="email" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="EMAIL ADDRESS"
                  required
                  className="flex-1 bg-transparent border-b border-white/10 py-4 focus:outline-none focus:border-brand-gold transition-all text-[11px] tracking-[0.4em] font-light placeholder:text-brand-muted/40"
                />
                <button 
                  disabled={status === 'loading'}
                  className="font-bold uppercase tracking-[0.6em] text-[11px] pb-4 border-b-2 border-brand-gold text-brand-gold hover:text-white hover:border-white transition-all disabled:opacity-30 self-start"
                >
                  {status === 'loading' ? 'Joining...' : 'Join The Ritual'}
                </button>
              </form>
            )}
            {status === 'error' && (
              <p className="text-red-400 text-[10px] uppercase tracking-widest font-bold">Ritual failed. Please try again.</p>
            )}
          </div>

          <div className="space-y-10">
            <h4 className="text-[12px] uppercase tracking-[0.5em] text-brand-muted font-bold">Navigation</h4>
            <ul className="space-y-5 text-[10px] font-medium uppercase tracking-[0.4em]">
              <li><a href="#shop" className="hover-gold opacity-60 hover:opacity-100">Collections</a></li>
              <li><a href="#about" className="hover-gold opacity-60 hover:opacity-100">The Ritual</a></li>
              <li><a href="#about" className="hover-gold opacity-60 hover:opacity-100">Philosophy</a></li>
              <li><a href="#shop" className="hover-gold opacity-60 hover:opacity-100">Gift Cards</a></li>
            </ul>
          </div>

          <div className="space-y-10">
            <h4 className="text-[12px] uppercase tracking-[0.5em] text-brand-muted font-bold">Service</h4>
            <ul className="space-y-5 text-[10px] font-medium uppercase tracking-[0.4em]">
              <li><a href="#" className="hover-gold opacity-60 hover:opacity-100">Contact Us</a></li>
              <li><a href="#" className="hover-gold opacity-60 hover:opacity-100">Sustainability</a></li>
              <li><a href="#" className="hover-gold opacity-60 hover:opacity-100">Privacy Policy</a></li>
              <li><a href="#" className="hover-gold opacity-60 hover:opacity-100">Terms of Rite</a></li>
            </ul>
          </div>
        </div>

        <div className="flex flex-col md:flex-row justify-between items-center pt-16 border-t border-brand-border gap-12">
          <div className="flex items-center gap-6 group">
             <Logo className="w-14 h-14 text-brand-gold group-hover:scale-110 transition-transform duration-700" />
             <div className="flex flex-col">
               <span className="font-serif text-3xl tracking-[0.3em] uppercase">Orefume</span>
               <span className="text-[8px] uppercase tracking-[0.6em] text-brand-muted font-bold">Luxury Artisans</span>
             </div>
          </div>
          <p className="text-[9px] font-medium uppercase tracking-[0.4em] text-brand-muted/60">
            &copy; {new Date().getFullYear()} Orefume Artisans. All rights reserved.
          </p>
          <div className="flex gap-10 text-brand-muted">
            <Instagram className="w-5 h-5 hover:text-brand-gold transition-all hover:scale-125" />
            <Twitter className="w-5 h-5 hover:text-brand-gold transition-all hover:scale-125" />
            <Facebook className="w-5 h-5 hover:text-brand-gold transition-all hover:scale-125" />
          </div>
        </div>
      </div>
    </footer>
  );
};

const Testimonials = () => {
  return (
    <section className="py-40 bg-brand-black border-y border-brand-border overflow-hidden relative">
      <div className="container mx-auto px-6 md:px-12 relative z-10">
        <div className="flex flex-col items-center text-center mb-32 space-y-6">
          <div className="flex items-center gap-4">
            <span className="w-12 h-px bg-brand-gold/30" />
            <span className="text-[11px] uppercase tracking-[0.8em] text-brand-gold font-bold">The Collective</span>
            <span className="w-12 h-px bg-brand-gold/30" />
          </div>
          <h2 className="font-serif text-6xl md:text-8xl text-brand-off-white leading-tight">Voices of the <br /> <span className="italic gold-gradient">Revolution</span></h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
          {TESTIMONIALS.map((t, i) => (
            <motion.div 
              key={i}
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.2, duration: 1 }}
              viewport={{ once: true }}
              className="p-12 border border-brand-border hover:border-brand-gold/40 transition-all duration-700 flex flex-col justify-between glass group"
            >
              <div>
                <span className="text-5xl font-serif text-brand-gold mb-8 block opacity-40 group-hover:opacity-100 transition-opacity">“</span>
                <p className="text-base font-light text-brand-off-white/80 leading-relaxed mb-10 tracking-wide italic">
                  {t.quote}
                </p>
              </div>
              <div className="space-y-4">
                <div className="w-10 h-px bg-brand-gold group-hover:w-full transition-all duration-1000" />
                <h4 className="font-serif text-2xl text-brand-off-white group-hover:text-brand-gold transition-colors">{t.name}</h4>
                <p className="text-[10px] uppercase tracking-[0.4em] text-brand-muted font-bold">{t.role}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

const PhilosophySection = () => {
  return (
    <section id="philosophy" className="py-40 bg-brand-black relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-brand-gold/40 to-transparent" />
      <div className="container mx-auto px-6 md:px-12">
        <div className="max-w-5xl mx-auto text-center space-y-16">
          <motion.div 
            initial={{ opacity: 0, scale: 0.8 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="inline-block p-6 border border-brand-gold/20 rounded-full mb-10 bg-brand-dark-surface relative group"
          >
             <div className="absolute inset-0 bg-brand-gold/10 rounded-full scale-110 opacity-0 group-hover:opacity-100 transition-opacity" />
             <div className="w-20 h-20 bg-brand-gold rounded-full flex items-center justify-center relative z-10 shadow-[0_0_30px_rgba(212,175,55,0.4)]">
                <Leaf className="w-10 h-10 text-brand-black" />
             </div>
          </motion.div>
          <h2 className="font-serif text-6xl md:text-[7rem] text-brand-off-white leading-[0.9] tracking-tighter">
            A Return to the <br /> <span className="italic gold-gradient">Essential.</span>
          </h2>
          <p className="text-brand-muted text-sm lg:text-xl leading-relaxed font-light uppercase tracking-[0.1em] max-w-3xl mx-auto opacity-80">
            We believe that scent is more than a product—it is a silent language, a physical memory, and a daily ritual. By removing the alcohol and the glass, we reveal the raw soul of the fragrance.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-16 pt-20 hidden sm:grid">
             {[
               { title: "Ethical Sourcing", desc: "100% Traceable Ingredients" },
               { title: "Zero Waste", desc: "Compostable Refill System", active: true },
               { title: "Artisanal Craft", desc: "Hand-Poured in Batches" }
             ].map((item, i) => (
               <div key={i} className={cn("space-y-6", i === 1 && "border-x border-brand-border px-12")}>
                  <h4 className="text-brand-gold text-[12px] uppercase tracking-[0.5em] font-bold">{item.title}</h4>
                  <p className="text-[10px] text-brand-muted uppercase tracking-[0.3em] font-medium opacity-60">{item.desc}</p>
               </div>
             ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default function Store() {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [cart, setCart] = useState<any[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);

  useEffect(() => {
    async function fetchProducts() {
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .order('id', { ascending: true });
      
      if (data && data.length > 0) {
        setProducts(data);
      } else {
        setProducts(PRODUCTS);
      }
      setLoading(false);
    }
    fetchProducts();
  }, []);

  const addToCart = (product: any) => {
    setCart(prev => [...prev, product]);
    setIsCartOpen(true);
  };

  const removeFromCart = (index: number) => {
    setCart(prev => prev.filter((_, i) => i !== index));
  };

  const clearCart = () => {
    setCart([]);
  };

  const openDetails = (product: any) => {
    setSelectedProduct(product);
    setIsDetailOpen(true);
  };

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-brand-black flex flex-col items-center justify-center space-y-12">
        <motion.div
          animate={{ 
            scale: [1, 1.1, 1],
            rotate: [0, 360],
            opacity: [0.5, 1, 0.5]
          }}
          transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
          className="text-brand-gold"
        >
          <Logo className="w-24 h-24" />
        </motion.div>
        <div className="space-y-4 text-center">
           <h2 className="font-serif text-3xl text-brand-off-white italic tracking-[0.4em] animate-pulse">Invoking the Archives</h2>
           <div className="w-64 h-px bg-white/5 relative overflow-hidden mx-auto">
              <motion.div 
                animate={{ x: [-256, 256] }}
                transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                className="absolute inset-0 bg-brand-gold w-1/2 shadow-[0_0_10px_rgba(212,175,55,0.8)]"
              />
           </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative selection:bg-brand-gold selection:text-brand-black bg-brand-black">
      <CustomCursor />
      
      <motion.div 
        className="fixed top-0 left-0 right-0 h-1 bg-brand-gold z-[1000] origin-left shadow-[0_0_15px_rgba(212,175,55,0.5)]"
        style={{ scaleX }}
      />
      
      <Navbar cartCount={cart.length} onCartClick={() => setIsCartOpen(true)} />
      
      <main>
        <Hero onInitiate={() => openDetails(products[0] || PRODUCTS[0])} />
        
        <ProductSection products={products} addToCart={addToCart} onOpenDetails={openDetails} />
        
        <AlchemySection />

        <ScrollTransition />

        <AboutSection />
        
        <PhilosophySection />

        <Testimonials />
      </main>
      
      <Footer />

      <CartPopup 
        isOpen={isCartOpen} 
        onClose={() => setIsCartOpen(false)} 
        cart={cart}
        removeFromCart={removeFromCart}
        onCheckout={() => {
          setIsCartOpen(false);
          setIsCheckoutOpen(true);
        }}
      />

      <ProductDetailModal 
        isOpen={isDetailOpen}
        product={selectedProduct}
        onClose={() => setIsDetailOpen(false)}
        addToCart={addToCart}
      />

      <CheckoutModal 
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        cart={cart}
        clearCart={clearCart}
      />
    </div>
  );
}

const ScrollTransition = () => {
  const container = useRef(null);
  const { scrollYProgress } = useScroll({
    target: container,
    offset: ["start end", "end start"]
  });

  const scale = useTransform(scrollYProgress, [0, 0.5], [1.3, 1]);
  const y = useTransform(scrollYProgress, [0, 1], ["-15%", "15%"]);
  const opacity = useTransform(scrollYProgress, [0, 0.2, 0.8, 1], [0, 1, 1, 0]);
  const textBlur = useTransform(scrollYProgress, [0, 0.5, 1], ["10px", "0px", "10px"]);

  return (
    <section ref={container} className="h-screen relative overflow-hidden border-y border-brand-border">
      <motion.div style={{ y, scale }} className="absolute inset-0">
        <img 
          src="/images/Gemini_Generated_Image_1wr1911wr1911wr1-processed(lightpdf.com).png" 
          alt="Scent Texture"
          className="w-full h-full object-cover opacity-40 grayscale"
          referrerPolicy="no-referrer"
        />
      </motion.div>
      <div className="absolute inset-0 bg-gradient-to-b from-brand-black via-transparent to-brand-black opacity-80" />
      <div className="absolute inset-0 flex items-center justify-center text-center px-6">
        <motion.div
          style={{ opacity, filter: `blur(${textBlur})` }}
          className="space-y-16"
        >
          <div className="flex flex-col items-center gap-6">
             <motion.span 
               initial={{ width: 0 }}
               whileInView={{ width: 64 }}
               className="h-px bg-brand-gold" 
             />
             <span className="text-[14px] uppercase tracking-[1.2em] text-brand-gold font-bold italic">The Essence</span>
             <motion.span 
               initial={{ width: 0 }}
               whileInView={{ width: 64 }}
               className="h-px bg-brand-gold" 
             />
          </div>
          <motion.h2 
            className="font-serif text-7xl md:text-9xl lg:text-[16rem] text-brand-off-white uppercase font-light leading-[0.8] text-center tracking-tighter"
          >
            MORE THAN <br /> <span className="italic gold-gradient">PERFUME.</span>
          </motion.h2>
        </motion.div>
      </div>
    </section>
  );
};
