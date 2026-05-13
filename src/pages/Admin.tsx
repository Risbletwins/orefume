import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Plus, 
  Edit2, 
  Trash2, 
  Save, 
  X, 
  LayoutDashboard, 
  Package, 
  LogOut,
  Upload,
  ChevronLeft
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { cn } from '../lib/utils';
import { Logo } from '../components/Logo';

export default function Admin() {
  const [session, setSession] = useState<any>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(true);
  const [products, setProducts] = useState<any[]>([]);
  const [isEditing, setIsEditing] = useState<any>(null);
  const [formData, setFormData] = useState<any>({});

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setLoading(false);
    });

    supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });
  }, []);

  useEffect(() => {
    if (session) {
      fetchProducts();
    }
  }, [session]);

  async function fetchProducts() {
    const { data } = await supabase.from('products').select('*').order('id');
    if (data) setProducts(data);
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) alert(error.message);
  };

  const handleLogout = () => supabase.auth.signOut();

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const { error } = await supabase
      .from('products')
      .upsert(formData);
    
    if (error) {
      alert(error.message);
    } else {
      setIsEditing(null);
      fetchProducts();
    }
  };

  const handleDelete = async (id: any) => {
    if (confirm('Initiate destruction of this ritual?')) {
      await supabase.from('products').delete().eq('id', id);
      fetchProducts();
    }
  };

  if (loading) return <div className="min-h-screen bg-brand-black flex items-center justify-center text-brand-gold">Loading Rituals...</div>;

  if (!session) {
    return (
      <div className="min-h-screen bg-brand-black flex items-center justify-center p-6">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md p-12 border border-brand-border bg-brand-dark-surface space-y-8"
        >
          <div className="text-center space-y-4">
            <Logo className="w-16 h-16 mx-auto text-brand-gold" />
            <div className="space-y-2">
               <h1 className="font-serif text-3xl text-brand-off-white italic">Authorized Access</h1>
               <p className="text-[10px] uppercase tracking-[0.4em] text-brand-gold font-bold">Orefume Moderator Portal</p>
            </div>
          </div>
          <form onSubmit={handleLogin} className="space-y-8">
            <div className="space-y-4">
              <div className="space-y-1">
                <label className="text-[9px] uppercase tracking-widest text-brand-muted font-bold">Email Sigil</label>
                <input 
                  type="email" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-transparent border-b border-brand-border py-3 text-brand-off-white focus:outline-none focus:border-brand-gold transition-all placeholder:opacity-20"
                  placeholder="mod@orefume.com"
                  required
                />
              </div>
              <div className="space-y-1">
                <label className="text-[9px] uppercase tracking-widest text-brand-muted font-bold">Secret Rite (Password)</label>
                <input 
                  type="password" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-transparent border-b border-brand-border py-3 text-brand-off-white focus:outline-none focus:border-brand-gold transition-all placeholder:opacity-20"
                  placeholder="••••••••"
                  required
                />
              </div>
            </div>
            <button className="btn-premium w-full py-5">
              Gain Entry
            </button>
          </form>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-brand-black flex">
      {/* Sidebar */}
      <aside className="w-64 border-r border-brand-border flex flex-col p-8 space-y-12">
        <div className="flex items-center gap-3 text-brand-gold">
          <Logo className="w-8 h-8" />
          <span className="font-serif text-xl uppercase tracking-widest">Portal</span>
        </div>

        <nav className="flex-1 space-y-4">
          <button className="flex items-center gap-4 text-brand-off-white text-[10px] uppercase tracking-[0.2em] w-full p-3 bg-brand-gold/10 border-l-2 border-brand-gold">
            <Package className="w-4 h-4" />
            Products
          </button>
        </nav>

        <button 
          onClick={handleLogout}
          className="flex items-center gap-4 text-brand-muted hover:text-red-400 text-[10px] uppercase tracking-[0.2em] transition-colors"
        >
          <LogOut className="w-4 h-4" />
          Dissolve Session
        </button>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-12 overflow-y-auto">
        <header className="flex justify-between items-end mb-20">
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <span className="text-[10px] uppercase tracking-[0.6em] text-brand-gold font-bold">Archives</span>
              <div className="w-12 h-px bg-brand-gold/20" />
            </div>
            <h2 className="text-6xl font-serif text-brand-off-white italic">Product <span className="gold-gradient">Rituals</span></h2>
          </div>
          <button 
            onClick={() => {
              setIsEditing(true);
              setFormData({ stock_status: true, notes: { top: '', heart: '', base: '' } });
            }}
            className="btn-premium px-8"
          >
            <Plus className="w-4 h-4 mr-2 inline-block" />
            New Scent
          </button>
        </header>

        <div className="grid grid-cols-1 gap-8">
          {products.map((p) => (
            <div key={p.id} className="p-8 border border-brand-border bg-brand-dark-surface/50 glass flex items-center justify-between group hover:border-brand-gold transition-all duration-700">
              <div className="flex items-center gap-12">
                <div className="w-24 h-24 bg-brand-black border border-brand-border overflow-hidden relative group-hover:border-brand-gold/30 transition-colors">
                  <img src={p.image_url || p.image} alt={p.name} className="w-full h-full object-contain grayscale group-hover:grayscale-0 transition-all duration-700 scale-75 group-hover:scale-90" />
                </div>
                <div className="space-y-2">
                  <h4 className="font-serif text-3xl text-brand-off-white group-hover:text-brand-gold transition-colors">{p.name}</h4>
                  <p className="text-brand-gold text-[12px] uppercase tracking-[0.4em] font-bold">{p.price}</p>
                </div>
                <div className="hidden lg:block px-12 border-l border-brand-border">
                  <span className={cn(
                    "text-[9px] uppercase tracking-[0.4em] px-4 py-2 font-bold",
                    p.stock_status ? "text-green-400 border border-green-400/20 bg-green-400/5" : "text-red-400 border border-red-400/20 bg-red-400/5"
                  )}>
                    {p.stock_status ? 'Active' : 'Depleted'}
                  </span>
                </div>
              </div>
              <div className="flex gap-6">
                <button 
                  onClick={() => {
                    setIsEditing(true);
                    setFormData(p);
                  }}
                  className="p-4 text-brand-muted hover:text-brand-gold transition-all hover:scale-110"
                >
                  <Edit2 className="w-5 h-5" />
                </button>
                <button 
                  onClick={() => handleDelete(p.id)}
                  className="p-4 text-brand-muted hover:text-red-400 transition-all hover:scale-110"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </main>

      {/* Editor Modal */}
      <AnimatePresence>
        {isEditing && (
          <div className="fixed inset-0 z-[200] flex items-center justify-end">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsEditing(null)}
              className="absolute inset-0 bg-brand-black/80 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              className="relative w-full max-w-xl h-full bg-brand-dark-surface border-l border-brand-border p-12 overflow-y-auto space-y-12"
            >
              <div className="flex justify-between items-center">
                <h3 className="font-serif text-3xl text-brand-off-white">Ritual Scribe</h3>
                <button onClick={() => setIsEditing(null)} className="text-brand-muted hover:text-brand-gold">
                  <X className="w-6 h-6" />
                </button>
              </div>

              <form onSubmit={handleSave} className="space-y-8">
                <div className="grid grid-cols-2 gap-8">
                  <div className="space-y-1">
                    <label className="text-[9px] uppercase tracking-widest text-brand-muted">Name</label>
                    <input 
                      className="w-full bg-transparent border-b border-brand-border py-2 text-brand-off-white focus:outline-none focus:border-brand-gold transition-colors"
                      value={formData.name || ''}
                      onChange={e => setFormData({...formData, name: e.target.value})}
                      required
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[9px] uppercase tracking-widest text-brand-muted">Price</label>
                    <input 
                      className="w-full bg-transparent border-b border-brand-border py-2 text-brand-off-white focus:outline-none focus:border-brand-gold transition-colors"
                      value={formData.price || ''}
                      onChange={e => setFormData({...formData, price: e.target.value})}
                      placeholder="$0.00"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[9px] uppercase tracking-widest text-brand-muted">Description</label>
                  <textarea 
                    className="w-full bg-transparent border-b border-brand-border py-2 text-brand-off-white focus:outline-none focus:border-brand-gold transition-colors min-h-[100px]"
                    value={formData.description || ''}
                    onChange={e => setFormData({...formData, description: e.target.value})}
                    required
                  />
                </div>

                <div className="grid grid-cols-3 gap-6">
                  <div className="space-y-1">
                    <label className="text-[9px] uppercase tracking-widest text-brand-muted">Top Notes</label>
                    <input 
                      className="w-full bg-transparent border-b border-brand-border py-2 text-brand-off-white focus:outline-none focus:border-brand-gold transition-colors text-xs"
                      value={formData.notes?.top || ''}
                      onChange={e => setFormData({...formData, notes: {...formData.notes, top: e.target.value}})}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[9px] uppercase tracking-widest text-brand-muted">Heart Notes</label>
                    <input 
                      className="w-full bg-transparent border-b border-brand-border py-2 text-brand-off-white focus:outline-none focus:border-brand-gold transition-colors text-xs"
                      value={formData.notes?.heart || ''}
                      onChange={e => setFormData({...formData, notes: {...formData.notes, heart: e.target.value}})}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[9px] uppercase tracking-widest text-brand-muted">Base Notes</label>
                    <input 
                      className="w-full bg-transparent border-b border-brand-border py-2 text-brand-off-white focus:outline-none focus:border-brand-gold transition-colors text-xs"
                      value={formData.notes?.base || ''}
                      onChange={e => setFormData({...formData, notes: {...formData.notes, base: e.target.value}})}
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[9px] uppercase tracking-widest text-brand-muted">Ingredients</label>
                  <input 
                    className="w-full bg-transparent border-b border-brand-border py-2 text-brand-off-white focus:outline-none focus:border-brand-gold transition-colors"
                    value={formData.ingredients || ''}
                    onChange={e => setFormData({...formData, ingredients: e.target.value})}
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[9px] uppercase tracking-widest text-brand-muted">The Ritual</label>
                  <input 
                    className="w-full bg-transparent border-b border-brand-border py-2 text-brand-off-white focus:outline-none focus:border-brand-gold transition-colors"
                    value={formData.ritual || ''}
                    onChange={e => setFormData({...formData, ritual: e.target.value})}
                  />
                </div>

                <div className="flex items-center gap-4 pt-4">
                  <input 
                    type="checkbox" 
                    id="stock"
                    checked={formData.stock_status}
                    onChange={e => setFormData({...formData, stock_status: e.target.checked})}
                    className="w-4 h-4 accent-brand-gold"
                  />
                  <label htmlFor="stock" className="text-[10px] uppercase tracking-widest text-brand-off-white">Available in Archives</label>
                </div>

                <button className="w-full py-5 bg-brand-gold text-brand-black text-[10px] font-bold uppercase tracking-[0.5em] hover:bg-white transition-all flex items-center justify-center gap-3 shadow-xl">
                  <Save className="w-4 h-4" />
                  Seal Ritual
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
