import React, { useState, useEffect, useRef } from 'react';
import { HashRouter, Routes, Route, Navigate, useLocation, useNavigate, useParams } from 'react-router-dom';
import { AppProvider, useApp } from './store';
import { UserRole, Language, Property, User, PropertyType, ListingStatus, PlanType, Currency } from './types';
import { TRANSLATIONS, DISTRICTS, EXCHANGE_RATE } from './constants';
import * as Lucide from 'lucide-react';

// --- Icons ---
const Icons = {
  MapPin: Lucide.MapPin,
  Search: Lucide.Search,
  Plus: Lucide.Plus,
  User: Lucide.User,
  Users: Lucide.Users,
  Home: Lucide.Home,
  MessageCircle: Lucide.MessageCircle,
  Compass: Lucide.Compass,
  ChevronLeft: Lucide.ChevronLeft,
  ChevronRight: Lucide.ChevronRight,
  Filter: Lucide.Filter,
  Check: Lucide.Check,
  X: Lucide.X,
  Camera: Lucide.Camera,
  Shield: Lucide.Shield,
  CreditCard: Lucide.CreditCard,
  Upload: Lucide.Upload,
  Settings: Lucide.Settings,
  Image: Lucide.Image,
  LogOut: Lucide.LogOut,
  Phone: Lucide.Phone,
  Send: Lucide.Send,
  Trash: Lucide.Trash2,
  Calendar: Lucide.Calendar,
  Clock: Lucide.Clock,
  FileCheck: Lucide.FileCheck,
  AlertCircle: Lucide.AlertCircle,
  Flag: Lucide.Flag,
  DollarSign: Lucide.DollarSign,
  BarChart: Lucide.BarChart,
  Heart: Lucide.Heart,
  Share2: Lucide.Share2,
  Globe: Lucide.Globe,
  Coins: Lucide.Coins,
  Map: Lucide.Map,
  BadgeCheck: Lucide.BadgeCheck,
  Eye: Lucide.Eye,
  Percent: Lucide.Percent,
  Tag: Lucide.Tag,
  Bell: Lucide.Bell,
  MessageSquare: Lucide.MessageSquare,
  Lock: Lucide.Lock,
  Edit: Lucide.Edit
};

// --- Helpers ---
const formatPrice = (priceUSD: number, currency: Currency) => {
    if (currency === 'USD') return `$${priceUSD.toLocaleString()}`;
    return `${(priceUSD * EXCHANGE_RATE).toLocaleString()} UZS`;
};

// --- Components ---

const Loader = ({ className = "" }: { className?: string }) => (
    <div className={`flex flex-col items-center justify-center ${className}`}>
        <div className="bg-violet-100 p-3 rounded-full animate-bounce">
             <Icons.Home className="text-violet-700 animate-pulse" size={32} />
        </div>
        <div className="flex gap-1 mt-2">
            <div className="w-1.5 h-1.5 bg-violet-600 rounded-full animate-bounce delay-75"></div>
            <div className="w-1.5 h-1.5 bg-violet-600 rounded-full animate-bounce delay-100"></div>
            <div className="w-1.5 h-1.5 bg-violet-600 rounded-full animate-bounce delay-150"></div>
        </div>
    </div>
);

const SplashScreen = ({ onFinish }: { onFinish: () => void }) => {
    useEffect(() => {
        const timer = setTimeout(onFinish, 2000); // 2s duration
        return () => clearTimeout(timer);
    }, []);
    return (
        <div className="fixed inset-0 z-50 bg-violet-900 flex flex-col items-center justify-center text-white">
            <div className="animate-bounce mb-4 bg-white/10 p-6 rounded-full">
                <Icons.Home size={64} className="text-white" />
            </div>
            <h1 className="text-5xl font-extrabold animate-pulse tracking-tighter">1RENT</h1>
            <p className="text-violet-300 mt-2 font-medium tracking-widest text-sm">PREMIUM REAL ESTATE</p>
        </div>
    );
};

const NotificationPanel = ({ onClose }: { onClose: () => void }) => {
    const { notifications, markNotificationRead, clearNotifications, user } = useApp();
    const myNotifs = notifications.filter(n => n.userId === user?.id).sort((a,b) => b.timestamp - a.timestamp);

    return (
        <div className="fixed inset-0 z-50 bg-black/50 flex justify-end">
            <div className="w-80 bg-white h-full shadow-2xl p-4 overflow-y-auto animate-slide-up">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-xl font-bold flex items-center gap-2"><Icons.Bell /> Notifications</h2>
                    <button onClick={onClose}><Icons.X /></button>
                </div>
                {myNotifs.length === 0 ? <p className="text-slate-400 text-center">No notifications</p> : (
                    <div className="space-y-2">
                        <button onClick={clearNotifications} className="text-xs text-red-500 font-bold mb-2">Clear All</button>
                        {myNotifs.map(n => (
                            <div key={n.id} onClick={() => markNotificationRead(n.id)} className={`p-3 rounded-xl border-l-4 ${n.isRead ? 'bg-slate-50 border-slate-300' : 'bg-white shadow-sm border-violet-500'}`}>
                                <h4 className="font-bold text-sm">{n.title}</h4>
                                <p className="text-xs text-slate-600">{n.message}</p>
                                <p className="text-[10px] text-slate-400 mt-1">{new Date(n.timestamp).toLocaleString()}</p>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

const BottomNav = () => {
  const { user, notifications } = useApp();
  const navigate = useNavigate();
  const location = useLocation();
  const isActive = (path: string) => location.pathname === path;
  const [showNotifs, setShowNotifs] = useState(false);
  const unreadCount = notifications.filter(n => n.userId === user?.id && !n.isRead).length;

  if (user?.role === UserRole.ADMIN) return null;

  return (
    <>
    {showNotifs && <NotificationPanel onClose={() => setShowNotifs(false)} />}
    <div className="fixed bottom-0 left-0 right-0 h-20 bg-white border-t border-slate-100 pb-4 pt-2 px-6 flex items-center justify-between z-40 shadow-[0_-5px_20px_rgba(0,0,0,0.03)] rounded-t-3xl">
      <button onClick={() => navigate('/')} className={`flex flex-col items-center space-y-1 ${isActive('/') ? 'text-violet-700' : 'text-slate-400'}`}>
        <Icons.Home size={24} />
        <span className="text-[10px] font-medium">Home</span>
      </button>
      
      <button onClick={() => navigate('/chat')} className={`flex flex-col items-center space-y-1 ${isActive('/chat') ? 'text-violet-700' : 'text-slate-400'}`}>
        <Icons.MessageCircle size={24} />
        <span className="text-[10px] font-medium">Chat</span>
      </button>

      {user?.role === UserRole.OWNER && (
        <div className="-mt-12">
            <button onClick={() => navigate('/add')} className="w-16 h-16 rounded-full bg-violet-700 text-white flex items-center justify-center shadow-lg shadow-violet-300 transform active:scale-95 transition-all border-4 border-white">
            <Icons.Plus size={32} />
            </button>
        </div>
      )}

      <button onClick={() => setShowNotifs(true)} className={`flex flex-col items-center space-y-1 ${showNotifs ? 'text-violet-700' : 'text-slate-400'} relative`}>
        <Icons.Bell size={24} />
        {unreadCount > 0 && <span className="absolute -top-1 right-2 w-4 h-4 bg-red-500 rounded-full text-[10px] text-white flex items-center justify-center border-2 border-white">{unreadCount}</span>}
        <span className="text-[10px] font-medium">Updates</span>
      </button>

      <button onClick={() => navigate('/profile')} className={`flex flex-col items-center space-y-1 ${isActive('/profile') ? 'text-violet-700' : 'text-slate-400'}`}>
        <Icons.User size={24} />
        <span className="text-[10px] font-medium">Profile</span>
      </button>
    </div>
    </>
  );
};

const RealMap = ({ 
  listings = [], 
  onSelect, 
  selectable = false,
  onLocationSelect,
  center = [41.2995, 69.2401],
  zoom = 13
}: { 
  listings?: Property[], 
  onSelect?: (p: Property) => void,
  selectable?: boolean,
  onLocationSelect?: (lat: number, lng: number) => void,
  center?: [number, number],
  zoom?: number
}) => {
    const mapRef = useRef<HTMLDivElement>(null);
    const mapInstance = useRef<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!mapRef.current) return;
        
        const L = (window as any).L;
        if (!L) return;

        if (!mapInstance.current) {
            mapInstance.current = L.map(mapRef.current).setView(center, zoom);

            L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
                attribution: '&copy; OpenStreetMap'
            }).addTo(mapInstance.current);

            mapInstance.current.on('load', () => setLoading(false));
            // Failsafe if event doesn't fire immediately
            setTimeout(() => setLoading(false), 1000);

            if (selectable && onLocationSelect) {
                mapInstance.current.on('click', (e: any) => {
                    const { lat, lng } = e.latlng;
                    mapInstance.current.eachLayer((layer: any) => {
                        if (layer.options && layer.options.title === 'Selected') {
                            mapInstance.current.removeLayer(layer);
                        }
                    });
                    L.marker([lat, lng], { title: 'Selected' }).addTo(mapInstance.current);
                    onLocationSelect(lat, lng);
                });
            }
        } else {
             mapInstance.current.setView(center, zoom);
        }

        // Listings Markers
        if (listings.length > 0 && mapInstance.current) {
            mapInstance.current.eachLayer((layer: any) => {
                if (layer instanceof L.Marker && layer.options.title !== 'Selected') {
                    mapInstance.current.removeLayer(layer);
                }
            });

            listings.forEach(p => {
                const marker = L.marker([p.location.lat, p.location.lng])
                    .addTo(mapInstance.current)
                    .bindPopup(`<div style="width:150px">
                        <b>${p.title}</b><br/>
                        $${p.price}<br/>
                        <img src="${p.images[0]}" style="width:100%;height:80px;object-fit:cover;margin-top:5px;border-radius:8px"/>
                    </div>`);
                
                marker.on('popupopen', () => {
                   if(onSelect) onSelect(p);
                });
            });
        }
        
        setTimeout(() => mapInstance.current?.invalidateSize(), 100);

    }, [listings, selectable, center, zoom]);

    return (
        <div className="relative w-full h-full">
            {loading && <div className="absolute inset-0 z-[1000] bg-slate-100 flex items-center justify-center"><Loader /></div>}
            <div ref={mapRef} className="w-full h-full z-0" />
        </div>
    );
};

// --- Added Missing Components ---

const BannerCarousel = () => {
  const { banners } = useApp();
  const activeBanners = banners.filter(b => b.active).sort((a,b) => a.order - b.order);
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => setCurrent(c => (c + 1) % activeBanners.length), 5000);
    return () => clearInterval(timer);
  }, [activeBanners.length]);

  if (activeBanners.length === 0) return null;

  return (
    <div className="relative w-full h-40 rounded-2xl overflow-hidden shadow-lg mt-6">
      {activeBanners.map((b, i) => (
        <a key={b.id} href={b.link} className={`absolute inset-0 transition-opacity duration-1000 ${i === current ? 'opacity-100' : 'opacity-0'}`}>
           <img src={b.image} className="w-full h-full object-cover" alt="Banner" />
        </a>
      ))}
      <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1">
        {activeBanners.map((_, i) => (
          <div key={i} className={`w-1.5 h-1.5 rounded-full ${i === current ? 'bg-white' : 'bg-white/50'}`} />
        ))}
      </div>
    </div>
  );
};

const BookingCalendar = ({ propertyId, ownerId, onBook }: { propertyId: string, ownerId: string, onBook: () => void }) => {
    const { addBooking, user } = useApp();
    const [date, setDate] = useState('');
    const [time, setTime] = useState('');
    
    const handleSubmit = () => {
        if(!user) return alert("Please login first");
        if(!date || !time) return alert("Select date and time");
        addBooking({
            propertyId,
            renterId: user.id,
            date,
            time
        });
        alert("Request sent!");
        onBook();
    };

    return (
        <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100">
            <h3 className="font-bold mb-4 flex items-center gap-2"><Icons.Calendar size={20}/> Schedule Viewing</h3>
            <div className="flex gap-4 mb-4">
                <input type="date" className="input-field border" value={date} onChange={e => setDate(e.target.value)} />
                <input type="time" className="input-field border" value={time} onChange={e => setTime(e.target.value)} />
            </div>
            <button onClick={handleSubmit} className="w-full bg-violet-700 text-white py-3 rounded-xl font-bold">Request Visit</button>
        </div>
    );
};

const AuthPage = ({ type }: { type: 'login' | 'register' }) => {
    const { login, register, language } = useApp();
    const navigate = useNavigate();
    const t = TRANSLATIONS[language];
    const [form, setForm] = useState({ email: '', password: '', name: '', role: UserRole.TENANT });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (type === 'login') {
            if (login(form.email, form.password)) {
                 navigate('/');
            } else {
                 alert('Invalid credentials');
            }
        } else {
            register({
                email: form.email,
                name: form.name,
                password: form.password,
                role: form.role,
                verificationDocs: undefined
            });
            navigate('/');
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
            <div className="bg-white p-8 rounded-3xl shadow-xl w-full max-w-md">
                <h1 className="text-3xl font-bold text-violet-900 mb-2">{type === 'login' ? t.login : t.register}</h1>
                <p className="text-slate-500 mb-8">Welcome to 1RENT</p>
                <form onSubmit={handleSubmit} className="space-y-4">
                    {type === 'register' && (
                        <>
                            <input placeholder={t.name} className="input-field" value={form.name} onChange={e => setForm({...form, name: e.target.value})} required />
                            <div className="flex bg-slate-100 p-1 rounded-xl">
                                <button type="button" onClick={() => setForm({...form, role: UserRole.TENANT})} className={`flex-1 py-2 rounded-lg text-sm font-bold transition-all ${form.role === UserRole.TENANT ? 'bg-white shadow-sm text-violet-700' : 'text-slate-500'}`}>{t.role_tenant}</button>
                                <button type="button" onClick={() => setForm({...form, role: UserRole.OWNER})} className={`flex-1 py-2 rounded-lg text-sm font-bold transition-all ${form.role === UserRole.OWNER ? 'bg-white shadow-sm text-violet-700' : 'text-slate-500'}`}>{t.role_owner}</button>
                            </div>
                        </>
                    )}
                    <input type="email" placeholder={t.email} className="input-field" value={form.email} onChange={e => setForm({...form, email: e.target.value})} required />
                    <input type="password" placeholder={t.password} className="input-field" value={form.password} onChange={e => setForm({...form, password: e.target.value})} required />
                    <button type="submit" className="w-full bg-violet-700 text-white py-4 rounded-xl font-bold shadow-lg shadow-violet-200 active:scale-95 transition-all">{t.submit}</button>
                </form>
                <p className="text-center mt-6 text-sm text-slate-500">
                    {type === 'login' ? "Don't have an account? " : "Already have an account? "}
                    <span onClick={() => navigate(type === 'login' ? '/register' : '/login')} className="text-violet-700 font-bold cursor-pointer underline">{type === 'login' ? t.register : t.login}</span>
                </p>
            </div>
        </div>
    );
};

const MapPage = () => {
    const { properties } = useApp();
    const navigate = useNavigate();
    return (
        <div className="h-screen flex flex-col">
            <div className="h-16 flex items-center px-4 bg-white shadow-sm z-10">
                <button onClick={() => navigate(-1)}><Icons.ChevronLeft size={24}/></button>
                <span className="ml-4 font-bold">Map View</span>
            </div>
            <div className="flex-1">
                 <RealMap listings={properties.filter(p => p.status === 'active')} onSelect={p => navigate(`/property/${p.id}`)} />
            </div>
        </div>
    );
};

const ExplorePage = () => {
    const { properties, language, currency } = useApp();
    const t = TRANSLATIONS[language];
    const navigate = useNavigate();
    const [filters, setFilters] = useState({ minPrice: 0, maxPrice: 10000, rooms: 0, district: '' });
    
    const filtered = properties.filter(p => 
        p.status === 'active' &&
        p.price >= filters.minPrice &&
        p.price <= filters.maxPrice &&
        (filters.rooms === 0 || p.specs.rooms === filters.rooms) &&
        (filters.district === '' || p.location.district === filters.district)
    );

    return (
        <div className="pb-24 min-h-screen bg-slate-50">
            <div className="p-6 bg-white shadow-sm sticky top-0 z-20">
                <h1 className="text-2xl font-bold mb-4">{t.explore}</h1>
                <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
                    {DISTRICTS.map(d => (
                         <button key={d} onClick={() => setFilters({...filters, district: filters.district === d ? '' : d})} className={`px-4 py-2 rounded-full whitespace-nowrap text-sm font-bold border transition-all ${filters.district === d ? 'bg-violet-700 text-white border-violet-700' : 'bg-white text-slate-600 border-slate-200'}`}>
                             {d}
                         </button>
                    ))}
                </div>
            </div>
            <div className="p-6 grid gap-4">
                {filtered.map(p => (
                     <div key={p.id} onClick={() => navigate(`/property/${p.id}`)} className="bg-white p-3 rounded-2xl shadow-sm border flex gap-4">
                        <img src={p.images[0]} className="w-24 h-24 rounded-xl object-cover bg-slate-200" />
                        <div>
                            <h3 className="font-bold truncate w-48">{p.title}</h3>
                            <p className="text-violet-700 font-bold">{formatPrice(p.price, currency)}</p>
                            <div className="text-xs text-slate-500 mt-2">{p.location.district} • {p.specs.rooms} rooms</div>
                        </div>
                     </div>
                ))}
            </div>
        </div>
    );
};

const AddListingWizard = () => {
    const { addProperty, user, config } = useApp();
    const navigate = useNavigate();
    const [step, setStep] = useState(1);
    const [data, setData] = useState<any>({
        title: '', description: '', price: 0, 
        location: { lat: 41.2995, lng: 69.2401, address: '', district: DISTRICTS[0] },
        images: [], amenities: [], 
        specs: { rooms: 1, area: 0, repair: 'average' },
        type: 'apartment', plan: 'simple', currency: 'USD',
        paymentReceipt: ''
    });

    if(!user || user.role !== UserRole.OWNER) return <Navigate to="/" />;

    const handleImage = (e: any) => {
        if(e.target.files?.[0]) {
             const reader = new FileReader();
             reader.onload = () => setData({...data, images: [...data.images, reader.result]});
             reader.readAsDataURL(e.target.files[0]);
        }
    };

    const handleReceipt = (e: any) => {
        if(e.target.files?.[0]) {
             const reader = new FileReader();
             reader.onload = () => setData({...data, paymentReceipt: reader.result});
             reader.readAsDataURL(e.target.files[0]);
        }
    };
    
    const submit = () => {
        if (!data.paymentReceipt) return alert("Please upload a payment receipt to continue.");
        addProperty({ ...data, ownerId: user.id });
        navigate('/profile');
    };

    return (
        <div className="min-h-screen bg-white pb-20">
            <div className="p-4 border-b flex items-center justify-between">
                <button onClick={() => navigate(-1)}><Icons.X/></button>
                <span className="font-bold">New Listing ({step}/4)</span>
                <div className="w-6"/>
            </div>
            <div className="p-6">
                {step === 1 && (
                    <div className="space-y-4">
                        <h2 className="text-xl font-bold">Basic Info</h2>
                        <input className="input-field border" placeholder="Title" value={data.title} onChange={e => setData({...data, title: e.target.value})} />
                        <textarea className="input-field border h-32" placeholder="Description" value={data.description} onChange={e => setData({...data, description: e.target.value})} />
                        <div className="flex gap-4">
                             <input type="number" className="input-field border" placeholder="Price (USD)" value={data.price} onChange={e => setData({...data, price: Number(e.target.value)})} />
                             <select className="input-field border" value={data.type} onChange={e => setData({...data, type: e.target.value})}>
                                 <option value="apartment">Apartment</option>
                                 <option value="house">House</option>
                             </select>
                        </div>
                        <button onClick={() => setStep(2)} className="w-full bg-violet-700 text-white py-3 rounded-xl font-bold mt-4">Next</button>
                    </div>
                )}
                {step === 2 && (
                    <div className="space-y-4">
                         <h2 className="text-xl font-bold">Specs & Images</h2>
                         <div className="flex gap-4">
                             <input type="number" className="input-field border" placeholder="Rooms" value={data.specs.rooms} onChange={e => setData({...data, specs: {...data.specs, rooms: Number(e.target.value)}})} />
                             <input type="number" className="input-field border" placeholder="Area (m2)" value={data.specs.area} onChange={e => setData({...data, specs: {...data.specs, area: Number(e.target.value)}})} />
                         </div>
                         <div className="grid grid-cols-3 gap-2">
                             {data.images.map((img: string, i: number) => <img key={i} src={img} className="w-full h-24 object-cover rounded-lg"/>)}
                             <label className="w-full h-24 border-2 border-dashed rounded-lg flex items-center justify-center cursor-pointer">
                                 <Icons.Camera className="text-slate-400"/>
                                 <input type="file" className="hidden" onChange={handleImage} />
                             </label>
                         </div>
                         <div className="flex gap-4 mt-6">
                            <button onClick={() => setStep(1)} className="flex-1 py-3 font-bold text-slate-500">Back</button>
                            <button onClick={() => setStep(3)} className="flex-1 bg-violet-700 text-white py-3 rounded-xl font-bold">Next</button>
                         </div>
                    </div>
                )}
                {step === 3 && (
                    <div className="space-y-4">
                        <h2 className="text-xl font-bold">Location</h2>
                        <div className="h-64 rounded-xl overflow-hidden bg-slate-100 border relative">
                             <RealMap selectable onLocationSelect={(lat, lng) => setData({...data, location: {...data.location, lat, lng}})} center={[data.location.lat, data.location.lng]} />
                        </div>
                        <select className="input-field border" value={data.location.district} onChange={e => setData({...data, location: {...data.location, district: e.target.value}})}>
                             {DISTRICTS.map(d => <option key={d} value={d}>{d}</option>)}
                        </select>
                        <input className="input-field border" placeholder="Street Address" value={data.location.address} onChange={e => setData({...data, location: {...data.location, address: e.target.value}})} />
                         <div className="flex gap-4 mt-6">
                            <button onClick={() => setStep(2)} className="flex-1 py-3 font-bold text-slate-500">Back</button>
                            <button onClick={() => setStep(4)} className="flex-1 bg-violet-700 text-white py-3 rounded-xl font-bold">Next</button>
                         </div>
                    </div>
                )}
                {step === 4 && (
                    <div className="space-y-6">
                        <h2 className="text-xl font-bold">Payment & Receipt</h2>
                        <div className="grid grid-cols-2 gap-4">
                            <div onClick={() => setData({...data, plan: 'simple'})} className={`p-4 border-2 rounded-xl cursor-pointer transition ${data.plan === 'simple' ? 'border-violet-700 bg-violet-50' : 'border-slate-200'}`}>
                                <div className="font-bold text-lg">Simple</div>
                                <div className="text-violet-700 font-bold">{config.planPriceSimple.toLocaleString()} UZS</div>
                            </div>
                            <div onClick={() => setData({...data, plan: 'pro'})} className={`p-4 border-2 rounded-xl cursor-pointer transition ${data.plan === 'pro' ? 'border-violet-700 bg-violet-50' : 'border-slate-200'}`}>
                                <div className="font-bold text-lg">PRO</div>
                                <div className="text-violet-700 font-bold">{config.planPricePro.toLocaleString()} UZS</div>
                            </div>
                        </div>

                        <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                             <p className="text-sm text-slate-500 mb-2 font-bold uppercase">Transfer to Card</p>
                             <p className="text-2xl font-mono font-bold text-slate-800 tracking-wider mb-1">{config.paymentCardNumber}</p>
                             <p className="text-sm text-slate-600 font-bold">{config.paymentCardName}</p>
                             <p className="text-xs text-slate-400 mt-1">{config.paymentCardDesc}</p>
                        </div>

                        <div>
                            <label className="block text-sm font-bold text-slate-700 mb-2">Upload Payment Receipt</label>
                            {data.paymentReceipt ? (
                                <div className="relative rounded-xl overflow-hidden border-2 border-green-500 shadow-md">
                                    <img src={data.paymentReceipt} className="w-full h-48 object-cover" />
                                    <div className="absolute inset-0 bg-black/10"></div>
                                    <button onClick={() => setData({...data, paymentReceipt: ''})} className="absolute top-2 right-2 bg-red-500 text-white p-2 rounded-full shadow-lg hover:bg-red-600 transition"><Icons.Trash size={16}/></button>
                                    <div className="absolute bottom-2 left-2 bg-green-500 text-white px-2 py-1 rounded text-xs font-bold flex items-center gap-1"><Icons.Check size={12}/> Uploaded</div>
                                </div>
                            ) : (
                                <label className="w-full h-32 border-2 border-dashed border-violet-300 rounded-xl flex flex-col items-center justify-center cursor-pointer hover:bg-violet-50 transition bg-white group">
                                    <div className="p-3 bg-violet-100 rounded-full mb-2 group-hover:bg-violet-200 transition">
                                        <Icons.Upload className="text-violet-600" size={24} />
                                    </div>
                                    <span className="text-sm text-violet-700 font-bold">Tap to upload receipt</span>
                                    <input type="file" accept="image/*" className="hidden" onChange={handleReceipt} />
                                </label>
                            )}
                        </div>

                         <div className="flex gap-4 mt-6">
                            <button onClick={() => setStep(3)} className="flex-1 py-3 font-bold text-slate-500 hover:bg-slate-100 rounded-xl transition">Back</button>
                            <button onClick={submit} className={`flex-1 py-3 rounded-xl font-bold text-white transition flex items-center justify-center gap-2 ${data.paymentReceipt ? 'bg-green-600 shadow-lg shadow-green-200 hover:bg-green-700' : 'bg-slate-300 cursor-not-allowed'}`} disabled={!data.paymentReceipt}>
                                <Icons.Check size={20}/> Finish & Pay
                            </button>
                         </div>
                    </div>
                )}
            </div>
        </div>
    );
};

const ChatPage = () => {
    const { messages, user, users, sendMessage, properties } = useApp();
    const navigate = useNavigate();
    const [activeChat, setActiveChat] = useState<string | null>(null);
    const [text, setText] = useState('');

    if(!user) return <Navigate to="/login" />;

    // Group messages by other user
    const chats = Array.from(new Set(messages.filter(m => m.senderId === user.id || m.receiverId === user.id)
        .map(m => m.senderId === user.id ? m.receiverId : m.senderId)));

    const currentMessages = activeChat ? messages.filter(m => 
        (m.senderId === user.id && m.receiverId === activeChat) || 
        (m.senderId === activeChat && m.receiverId === user.id)
    ).sort((a,b) => a.timestamp - b.timestamp) : [];

    const handleSend = () => {
        if(!activeChat || !text.trim()) return;
        sendMessage({ senderId: user.id, receiverId: activeChat, text });
        setText('');
    };

    if(activeChat) {
         const otherUser = users.find(u => u.id === activeChat);
         return (
             <div className="flex flex-col h-screen bg-slate-50 pb-20">
                 <div className="p-4 bg-white shadow-sm flex items-center gap-4">
                     <button onClick={() => setActiveChat(null)}><Icons.ChevronLeft/></button>
                     <div className="font-bold">{otherUser?.name || 'User'}</div>
                 </div>
                 <div className="flex-1 overflow-y-auto p-4 space-y-4">
                     {currentMessages.map(m => (
                         <div key={m.id} className={`flex ${m.senderId === user.id ? 'justify-end' : 'justify-start'}`}>
                             <div className={`max-w-[80%] p-3 rounded-2xl text-sm ${m.senderId === user.id ? 'bg-violet-700 text-white rounded-br-none' : 'bg-white shadow-sm rounded-bl-none'}`}>
                                 {m.text}
                                 {m.propertyId && <div className="mt-2 text-[10px] opacity-75 underline cursor-pointer" onClick={() => navigate(`/property/${m.propertyId}`)}>View Property</div>}
                             </div>
                         </div>
                     ))}
                 </div>
                 <div className="p-4 bg-white flex gap-2">
                     <input className="input-field border rounded-full" value={text} onChange={e => setText(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleSend()} placeholder="Type a message..." />
                     <button onClick={handleSend} className="p-3 bg-violet-700 text-white rounded-full"><Icons.Send size={20}/></button>
                 </div>
             </div>
         );
    }

    return (
        <div className="pb-24 min-h-screen bg-white">
            <div className="p-6 border-b">
                <h1 className="text-2xl font-bold">Messages</h1>
            </div>
            <div>
                {chats.length === 0 ? <p className="p-6 text-slate-400">No messages yet.</p> : chats.map(chatId => {
                    const other = users.find(u => u.id === chatId);
                    const lastMsg = messages.filter(m => (m.senderId === chatId && m.receiverId === user.id) || (m.senderId === user.id && m.receiverId === chatId)).sort((a,b) => b.timestamp - a.timestamp)[0];
                    return (
                        <div key={chatId} onClick={() => setActiveChat(chatId)} className="p-4 border-b flex gap-4 hover:bg-slate-50 cursor-pointer">
                            <div className="w-12 h-12 bg-violet-100 rounded-full flex items-center justify-center font-bold text-violet-700">{other?.name?.[0]}</div>
                            <div className="flex-1">
                                <div className="flex justify-between">
                                    <h3 className="font-bold">{other?.name}</h3>
                                    <span className="text-xs text-slate-400">{new Date(lastMsg.timestamp).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'})}</span>
                                </div>
                                <p className="text-sm text-slate-500 truncate">{lastMsg.text}</p>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

const ProfilePage = () => {
    const { user, logout, properties, deleteProperty, language } = useApp();
    const navigate = useNavigate();
    const t = TRANSLATIONS[language];

    if(!user) return <div className="p-10 text-center"><p className="mb-4">Please login</p><button onClick={() => navigate('/login')} className="bg-violet-700 text-white px-6 py-2 rounded-full font-bold">Login</button></div>;

    const myListings = properties.filter(p => p.ownerId === user.id);

    return (
        <div className="pb-24 min-h-screen bg-slate-50">
            <div className="bg-violet-900 text-white p-6 pt-10 rounded-b-[40px]">
                <div className="flex items-center gap-4">
                    <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center text-3xl font-bold backdrop-blur-sm">
                        {user.avatar ? <img src={user.avatar} className="w-full h-full rounded-full object-cover"/> : user.name[0]}
                    </div>
                    <div>
                        <h1 className="text-xl font-bold">{user.name}</h1>
                        <p className="text-violet-300 text-sm capitalize">{user.role}</p>
                    </div>
                </div>
                <div className="flex gap-4 mt-6">
                    <div className="flex-1 bg-white/10 p-3 rounded-2xl backdrop-blur-sm text-center">
                        <span className="block text-xl font-bold">{user.walletBalance || 0}</span>
                        <span className="text-xs text-violet-200">Wallet</span>
                    </div>
                    <div className="flex-1 bg-white/10 p-3 rounded-2xl backdrop-blur-sm text-center">
                        <span className="block text-xl font-bold">{user.listingsCount || 0}</span>
                        <span className="text-xs text-violet-200">Listings</span>
                    </div>
                </div>
            </div>
            
            <div className="p-6 space-y-6">
                {user.role === UserRole.OWNER && (
                    <div>
                        <h2 className="font-bold text-lg mb-4">My Listings</h2>
                        <div className="space-y-4">
                            {myListings.map(p => (
                                <div key={p.id} className="bg-white p-3 rounded-2xl shadow-sm flex gap-4">
                                    <img src={p.images[0]} className="w-20 h-20 rounded-xl object-cover" />
                                    <div className="flex-1">
                                        <h3 className="font-bold truncate">{p.title}</h3>
                                        <p className="text-xs text-slate-500 mb-2 capitalize">{p.status}</p>
                                        <div className="flex gap-2">
                                            <button onClick={() => navigate(`/property/${p.id}`)} className="bg-slate-100 p-2 rounded text-xs font-bold">View</button>
                                            <button onClick={() => deleteProperty(p.id)} className="bg-red-50 text-red-500 p-2 rounded text-xs font-bold">Delete</button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                            <button onClick={() => navigate('/add')} className="w-full py-3 border-2 border-dashed border-violet-300 text-violet-700 rounded-xl font-bold flex items-center justify-center gap-2">
                                <Icons.Plus /> Add New Listing
                            </button>
                        </div>
                    </div>
                )}
                
                <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
                     <button className="w-full p-4 text-left flex items-center justify-between border-b">
                         <div className="flex items-center gap-3"><Icons.Settings className="text-slate-400"/> Settings</div>
                         <Icons.ChevronRight className="text-slate-300"/>
                     </button>
                     <button className="w-full p-4 text-left flex items-center justify-between border-b">
                         <div className="flex items-center gap-3"><Icons.Shield className="text-slate-400"/> Verification</div>
                         {user.isVerified ? <Icons.Check className="text-green-500"/> : <span className="text-xs text-red-500">Not Verified</span>}
                     </button>
                     <button onClick={logout} className="w-full p-4 text-left flex items-center justify-between text-red-500">
                         <div className="flex items-center gap-3"><Icons.LogOut/> Logout</div>
                     </button>
                </div>
                
                {user.role === UserRole.ADMIN && (
                    <button onClick={() => navigate('/admin')} className="w-full bg-slate-800 text-white py-4 rounded-xl font-bold flex items-center justify-center gap-2">
                        <Icons.Lock size={20} /> Access Admin Panel
                    </button>
                )}
            </div>
        </div>
    );
};


const HomePage = () => {
    const { properties, user, language, setLanguage, currency, setCurrency, sendMessage } = useApp();
    const t = TRANSLATIONS[language];
    const navigate = useNavigate();
    
    const [search, setSearch] = useState('');
    const activeProperties = properties.filter(p => p.status === 'active');
    
    const filtered = activeProperties.filter(p => 
        p.title.toLowerCase().includes(search.toLowerCase()) || 
        p.location.address.toLowerCase().includes(search.toLowerCase()) ||
        (p.location.district && p.location.district.toLowerCase().includes(search.toLowerCase()))
    );

    const handleNegotiate = (e: React.MouseEvent, p: Property) => {
        e.stopPropagation();
        if(!user) return navigate('/login');
        if(user.id === p.ownerId) return;
        sendMessage({
            senderId: user.id,
            receiverId: p.ownerId,
            text: "Hello, I want to discuss the price for " + p.title,
            propertyId: p.id
        });
        navigate('/chat');
    };

    return (
        <div className="pb-24 bg-slate-50 min-h-screen">
             {/* Header Section (Same as before) */}
            <div className="bg-gradient-to-b from-[#6A1B9A] to-[#4A148C] rounded-b-[40px] px-6 pt-10 pb-8 shadow-2xl relative overflow-hidden">
                <div className="flex justify-between items-center mb-6 relative z-10">
                    <div>
                        <p className="text-violet-200 text-xs font-bold uppercase tracking-wider">Toshkent, O'zbekiston</p>
                        <h1 className="text-2xl font-bold text-white mt-1">Salom, {user?.name || 'Mehmon'}</h1>
                    </div>
                    <div className="flex items-center gap-3">
                         <button onClick={() => setCurrency(currency === 'USD' ? 'UZS' : 'USD')} className="bg-white/20 text-white w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold backdrop-blur-sm">
                             {currency === 'USD' ? '$' : 'S'}
                         </button>
                         <button onClick={() => setLanguage(language === 'uz' ? Language.EN : language === 'en' ? Language.RU : Language.UZ)} className="bg-white/20 text-white w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold uppercase backdrop-blur-sm">
                             {language}
                         </button>
                        {user ? (
                            <img onClick={() => navigate('/profile')} src={user.avatar} className="w-10 h-10 rounded-full bg-white p-0.5 cursor-pointer" />
                        ) : (
                            <button onClick={() => navigate('/login')} className="bg-white text-violet-900 px-4 py-2 rounded-full text-xs font-bold">Kirish</button>
                        )}
                    </div>
                </div>

                <div className="bg-white p-4 rounded-2xl shadow-lg relative z-10">
                    <div className="flex items-center gap-2">
                        <Icons.Search className="text-slate-400" />
                        <input className="flex-1 outline-none text-slate-800 font-medium" placeholder={t.searchPlaceholder} value={search} onChange={e => setSearch(e.target.value)} />
                    </div>
                </div>
            </div>

            <div className="px-6">
                <BannerCarousel />
                
                <div className="flex gap-4 mt-6">
                     <button onClick={() => navigate('/map')} className="flex-1 bg-violet-100 text-violet-700 py-3 rounded-xl font-bold flex items-center justify-center gap-2">
                        <Icons.Map size={20}/> {t.findNearest}
                     </button>
                     <button onClick={() => navigate('/explore')} className="flex-1 bg-white border border-slate-200 text-slate-700 py-3 rounded-xl font-bold flex items-center justify-center gap-2">
                        <Icons.Filter size={20}/> {t.filters}
                     </button>
                </div>

                <div className="mt-8">
                    <h2 className="font-bold text-slate-800 mb-4 text-lg">Yaqin atrofdagi uylar</h2>
                    <div className="space-y-4">
                        {filtered.length === 0 ? <p className="text-center text-slate-400 py-10">{t.noData}</p> : 
                            filtered.map(p => (
                                <div key={p.id} onClick={() => navigate(`/property/${p.id}`)} className="bg-white p-3 rounded-2xl shadow-sm border border-slate-100 flex gap-4 active:scale-[0.98] transition-all">
                                    <div className="w-28 h-28 bg-slate-200 rounded-xl overflow-hidden relative flex-shrink-0">
                                        <img src={p.images[0]} className="w-full h-full object-cover" />
                                        {p.plan === 'pro' && <div className="absolute top-1 left-1 bg-yellow-400 text-[8px] font-bold px-1 rounded shadow-sm">PRO</div>}
                                        <div className="absolute bottom-1 right-1 bg-white/90 px-1.5 py-0.5 rounded text-[10px] font-bold">{formatPrice(p.price, currency)}</div>
                                        <div className="absolute top-1 right-1 bg-black/50 text-white px-1.5 py-0.5 rounded text-[8px] font-bold flex items-center gap-1">
                                            <Icons.Eye size={8} /> {p.views || 0}
                                        </div>
                                    </div>
                                    <div className="flex-1 py-1 flex flex-col justify-between">
                                        <div>
                                            <h3 className="font-bold text-slate-800 leading-tight mb-1 truncate">{p.title}</h3>
                                            <p className="text-xs text-slate-400 mb-2">{p.location.district}</p>
                                            <div className="flex gap-2 text-[10px] font-bold text-slate-500 mb-2">
                                                <span className="bg-slate-50 px-2 py-1 rounded border">{p.specs.rooms} xona</span>
                                                <span className="bg-slate-50 px-2 py-1 rounded border">{p.specs.area} m²</span>
                                            </div>
                                        </div>
                                        <div className="flex justify-between items-center mt-1">
                                            {p.isPromoted && <span className="text-[10px] text-green-600 font-bold flex items-center gap-1"><Icons.Check size={10}/> Verified</span>}
                                            <button onClick={(e) => handleNegotiate(e, p)} className="px-2 py-1 bg-violet-100 text-violet-700 rounded-md text-[10px] font-bold flex items-center gap-1">
                                                <Icons.MessageSquare size={10} /> {t.negotiable}
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))
                        }
                    </div>
                </div>
            </div>
        </div>
    );
};

const PropertyDetailPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { properties, user, users, sendMessage, toggleFavorite, currency, incrementViews, language } = useApp();
    const t = TRANSLATIONS[language];
    const property = properties.find(p => p.id === id);
    const owner = users.find(u => u.id === property?.ownerId);
    const [currentImg, setCurrentImg] = useState(0);

    useEffect(() => {
        if (id) incrementViews(id);
    }, [id]);

    if (!property) return <div className="p-10 text-center flex justify-center"><Loader /></div>;

    const isFav = user?.favorites.includes(property.id);
    const isOwnerActive = owner?.lastActive && (Date.now() - owner.lastActive < 1000 * 60 * 10); 

    const handleChat = (msg?: string) => {
        if (!user) return navigate('/login');
        if (user.id === property.ownerId) return; 
        sendMessage({
            senderId: user.id,
            receiverId: property.ownerId,
            text: msg || `Hi, I am interested in your property: ${property.title}`,
            propertyId: property.id
        });
        navigate('/chat');
    };

    return (
        <div className="pb-24 bg-white min-h-screen animate-fade-in">
            <div className="relative h-80 bg-slate-200">
                 <img src={property.images[currentImg]} className="w-full h-full object-cover" />
                 <div className="absolute top-4 left-4 z-10 flex gap-4 w-full pr-8 justify-between">
                    <button onClick={() => navigate(-1)} className="p-2 bg-white/50 backdrop-blur rounded-full hover:bg-white"><Icons.ChevronLeft size={24}/></button>
                    <div className="flex gap-2">
                        <button onClick={() => { if(user) toggleFavorite(property.id); }} className={`p-2 backdrop-blur rounded-full ${isFav ? 'bg-red-500 text-white' : 'bg-white/50 hover:bg-white'}`}><Icons.Heart size={24} fill={isFav ? "currentColor" : "none"}/></button>
                        <button className="p-2 bg-white/50 backdrop-blur rounded-full hover:bg-white"><Icons.Share2 size={24}/></button>
                    </div>
                 </div>
                 {property.images.length > 1 && (
                     <>
                        <button onClick={() => setCurrentImg(c => c > 0 ? c - 1 : c)} className="absolute left-4 top-1/2 -translate-y-1/2 p-2 bg-white/30 hover:bg-white/50 rounded-full"><Icons.ChevronLeft color="white"/></button>
                        <button onClick={() => setCurrentImg(c => c < property.images.length - 1 ? c + 1 : c)} className="absolute right-4 top-1/2 -translate-y-1/2 p-2 bg-white/30 hover:bg-white/50 rounded-full"><Icons.ChevronRight color="white"/></button>
                     </>
                 )}
                 <div className="absolute bottom-10 right-4 z-10 bg-black/60 backdrop-blur-md text-white px-3 py-1.5 rounded-full text-xs font-bold flex items-center gap-2">
                    <Icons.Eye size={14} />
                    <span>{property.views || 0} views</span>
                 </div>
            </div>

            <div className="px-6 py-6 -mt-8 bg-white rounded-t-[30px] relative z-10 shadow-lg">
                <div className="flex justify-between items-start mb-4">
                    <div>
                        <div className="flex gap-2 mb-2">
                            {property.plan === 'pro' && <span className="bg-yellow-400 text-black text-[10px] font-bold px-2 py-0.5 rounded">PRO</span>}
                            {property.isPromoted && <span className="bg-green-500 text-white text-[10px] font-bold px-2 py-0.5 rounded">VERIFIED</span>}
                        </div>
                        <h1 className="text-2xl font-bold text-slate-800 leading-tight">{property.title}</h1>
                        <p className="text-slate-500 flex items-center gap-1 mt-1"><Icons.MapPin size={16}/> {property.location.district}</p>
                    </div>
                    <div className="text-right">
                        <p className="text-2xl font-bold text-violet-700">{formatPrice(property.price, currency)}</p>
                        <button onClick={() => handleChat("Hello, I want to discuss the price.")} className="text-xs text-violet-600 font-bold bg-violet-50 px-2 py-1 rounded mt-1 hover:bg-violet-100 transition">
                            {t.negotiable}
                        </button>
                    </div>
                </div>

                {/* Specs */}
                <div className="flex gap-4 mb-6 overflow-x-auto scrollbar-hide py-2">
                    <div className="spec-card">
                         <span className="text-violet-600 font-bold text-lg">{property.specs.rooms}</span>
                         <span className="text-xs text-slate-400">Rooms</span>
                    </div>
                    <div className="spec-card">
                         <span className="text-violet-600 font-bold text-lg">{property.specs.area}</span>
                         <span className="text-xs text-slate-400">m²</span>
                    </div>
                    <div className="spec-card">
                         <span className="text-violet-600 font-bold text-sm capitalize">{property.specs.repair || 'Avg'}</span>
                         <span className="text-xs text-slate-400">Repair</span>
                    </div>
                </div>

                <div className="mb-8">
                    <h3 className="font-bold text-lg mb-2">Description</h3>
                    <p className="text-slate-600 text-sm leading-relaxed">{property.description}</p>
                </div>

                <div className="mb-8">
                    <h3 className="font-bold text-lg mb-2">Location</h3>
                    <div className="h-48 rounded-2xl overflow-hidden border border-slate-200 relative pointer-events-none">
                         <RealMap listings={[property]} center={[property.location.lat, property.location.lng]} zoom={15}/>
                    </div>
                    <p className="text-sm text-slate-500 mt-2">{property.location.address}</p>
                </div>

                <div className="bg-slate-50 p-4 rounded-2xl flex items-center justify-between mb-8">
                    <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-violet-200 rounded-full flex items-center justify-center text-violet-700 font-bold text-lg relative">
                            {owner?.avatar ? <img src={owner.avatar} className="w-full h-full rounded-full"/> : (owner?.name?.[0] || 'O')}
                            {isOwnerActive && <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></div>}
                        </div>
                        <div>
                            <h4 className="font-bold">{owner?.name || 'Owner'}</h4>
                            <p className="text-xs text-slate-500">{isOwnerActive ? 'Online' : 'Offline'}</p>
                        </div>
                    </div>
                    <div className="flex gap-2">
                        <button onClick={() => handleChat()} className="p-3 bg-white text-violet-700 rounded-full shadow-sm hover:bg-violet-50 transition">
                            <Icons.MessageCircle size={20}/>
                        </button>
                        <a href={`tel:${property.contactPhone}`} className="p-3 bg-green-500 text-white rounded-full shadow-sm hover:bg-green-600 transition">
                            <Icons.Phone size={20}/>
                        </a>
                    </div>
                </div>

                <BookingCalendar propertyId={property.id} ownerId={property.ownerId} onBook={() => navigate('/')} />
            </div>
            <style>{`.spec-card { flex: 0 0 auto; width: 80px; height: 80px; display: flex; flex-direction: column; align-items: center; justify-content: center; background: #F8FAFC; border-radius: 16px; border: 1px solid #E2E8F0; }`}</style>
        </div>
    );
};

// ... Admin Panel Enhanced ...
const AdminPanel = () => {
    const { config, updateConfig, properties, updatePropertyStatus, banners, addBanner, removeBanner, bookings, users, user, updateProfile } = useApp();
    const navigate = useNavigate();
    const [tab, setTab] = useState('dashboard');
    const [newBanner, setNewBanner] = useState({link: '', image: ''});
    const [userSearch, setUserSearch] = useState('');

    // Local state for config editing
    const [editConfig, setEditConfig] = useState({ ...config });
    const [profileForm, setProfileForm] = useState({ pass: '', avatar: '' });

    if (user?.role !== UserRole.ADMIN) return <Navigate to="/" />;

    const handleBannerUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
         if (e.target.files && e.target.files[0]) {
            const reader = new FileReader();
            reader.onload = () => setNewBanner({...newBanner, image: reader.result as string});
            reader.readAsDataURL(e.target.files[0]);
        }
    };

    const saveConfig = () => {
        updateConfig(editConfig);
        alert("Configuration updated successfully!");
    };

    const updateAdminProfile = () => {
        const updates: Partial<User> = {};
        if (profileForm.pass) updates.password = profileForm.pass;
        if (profileForm.avatar) updates.avatar = profileForm.avatar;
        updateProfile(user.id, updates);
        alert("Profile updated!");
    };

    const toggleUserStatus = (u: User) => {
        const newStatus = u.status === 'active' ? 'blocked' : 'active';
        updateProfile(u.id, { status: newStatus });
    };

    // Dashboard Stats
    const today = new Date().setHours(0,0,0,0);
    const todayListings = properties.filter(p => p.createdAt > today).length;
    const pendingReceipts = properties.filter(p => p.status === 'payment_pending').length;
    const todayPayments = properties.filter(p => p.createdAt > today && (p.status === 'payment_pending' || p.status === 'active')).length; // Approx
    
    // Revenue Calc (Approximate based on plan types of active listings)
    const revenueSimple = properties.filter(p => p.plan === 'simple').length * config.planPriceSimple;
    const revenuePro = properties.filter(p => p.plan === 'pro').length * config.planPricePro;
    const totalIncome = revenueSimple + revenuePro;
    
    const proCount = properties.filter(p => p.plan === 'pro').length;
    const stdCount = properties.filter(p => p.plan === 'simple').length;

    // Simple Chart Data (Last 7 days)
    const last7Days = Array.from({length: 7}, (_, i) => {
        const d = new Date();
        d.setDate(d.getDate() - i);
        return d.setHours(0,0,0,0);
    }).reverse();

    const chartData = last7Days.map(ts => ({
        date: new Date(ts).toLocaleDateString('en-US', {weekday: 'short'}),
        count: properties.filter(p => p.createdAt >= ts && p.createdAt < ts + 86400000).length
    }));

    return (
        <div className="min-h-screen bg-slate-100 flex">
            {/* Sidebar */}
            <div className="w-64 bg-violet-900 text-white p-6 flex flex-col">
                <h1 className="text-2xl font-bold mb-10">Admin Panel</h1>
                <nav className="space-y-2 flex-1">
                    {[
                        {id: 'dashboard', icon: Icons.BarChart, label: 'Dashboard'},
                        {id: 'users', icon: Icons.Users, label: 'Users'},
                        {id: 'listings', icon: Icons.Home, label: 'Listings'},
                        {id: 'payments', icon: Icons.CreditCard, label: 'Payments'},
                        {id: 'banners', icon: Icons.Image, label: 'Banners'},
                        {id: 'settings', icon: Icons.Settings, label: 'Settings'},
                        {id: 'profile', icon: Icons.User, label: 'Profile'},
                    ].map(item => (
                        <button key={item.id} onClick={() => setTab(item.id)} className={`flex items-center gap-3 w-full p-3 rounded-xl transition-all ${tab === item.id ? 'bg-violet-700 shadow-lg' : 'hover:bg-violet-800'}`}>
                            <item.icon size={20}/> {item.label}
                        </button>
                    ))}
                </nav>
                <button onClick={() => navigate('/')} className="flex items-center gap-2 text-violet-300 hover:text-white mt-auto"><Icons.LogOut size={16}/> Exit</button>
            </div>

            {/* Content */}
            <div className="flex-1 p-8 overflow-y-auto">
                {tab === 'dashboard' && (
                    <div className="space-y-6">
                        <h2 className="text-2xl font-bold">Dashboard Overview</h2>
                        <div className="grid grid-cols-4 gap-4">
                            <div className="bg-white p-4 rounded-xl shadow-sm border-l-4 border-violet-500">
                                <p className="text-xs text-slate-500 uppercase font-bold">Today's Listings</p>
                                <p className="text-2xl font-bold text-slate-800">{todayListings}</p>
                            </div>
                            <div className="bg-white p-4 rounded-xl shadow-sm border-l-4 border-yellow-500">
                                <p className="text-xs text-slate-500 uppercase font-bold">Pending Receipts</p>
                                <p className="text-2xl font-bold text-slate-800">{pendingReceipts}</p>
                            </div>
                             <div className="bg-white p-4 rounded-xl shadow-sm border-l-4 border-green-500">
                                <p className="text-xs text-slate-500 uppercase font-bold">Total Income (Est)</p>
                                <p className="text-xl font-bold text-slate-800">{totalIncome.toLocaleString()} UZS</p>
                            </div>
                            <div className="bg-white p-4 rounded-xl shadow-sm border-l-4 border-blue-500">
                                <p className="text-xs text-slate-500 uppercase font-bold">Pro vs Standard</p>
                                <p className="text-lg font-bold text-slate-800">{proCount} / {stdCount}</p>
                            </div>
                        </div>

                        <div className="bg-white p-6 rounded-2xl shadow-sm">
                            <h3 className="font-bold mb-4">New Listings (Last 7 Days)</h3>
                            <div className="flex items-end gap-4 h-40">
                                {chartData.map((d, i) => (
                                    <div key={i} className="flex-1 flex flex-col items-center gap-2">
                                        <div className="w-full bg-violet-100 rounded-t-lg relative group transition-all hover:bg-violet-200" style={{height: `${Math.max(d.count * 10, 5)}%`}}>
                                            <div className="absolute -top-6 left-1/2 -translate-x-1/2 text-xs font-bold opacity-0 group-hover:opacity-100">{d.count}</div>
                                        </div>
                                        <span className="text-xs text-slate-400">{d.date}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}

                {tab === 'users' && (
                    <div className="space-y-6">
                        <h2 className="text-2xl font-bold">User Management</h2>
                        
                        {/* Search Bar */}
                        <div className="bg-white p-4 rounded-xl shadow-sm flex items-center gap-3">
                            <Icons.Search className="text-slate-400" />
                            <input 
                                className="flex-1 outline-none text-slate-700" 
                                placeholder="Search users by name or email..." 
                                value={userSearch} 
                                onChange={e => setUserSearch(e.target.value)} 
                            />
                        </div>

                        {/* Users Table */}
                        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
                            <table className="w-full text-left">
                                <thead className="bg-slate-50 border-b">
                                    <tr>
                                        <th className="p-4 text-xs font-bold text-slate-500 uppercase">User</th>
                                        <th className="p-4 text-xs font-bold text-slate-500 uppercase">Role</th>
                                        <th className="p-4 text-xs font-bold text-slate-500 uppercase">Status</th>
                                        <th className="p-4 text-xs font-bold text-slate-500 uppercase">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y">
                                    {users.filter(u => u.name.toLowerCase().includes(userSearch.toLowerCase()) || u.email.toLowerCase().includes(userSearch.toLowerCase())).map(u => (
                                        <tr key={u.id} className="hover:bg-slate-50">
                                            <td className="p-4 flex items-center gap-3">
                                                <div className="w-8 h-8 bg-violet-100 rounded-full flex items-center justify-center text-violet-700 font-bold text-xs">{u.name[0]}</div>
                                                <div>
                                                    <div className="font-bold text-sm text-slate-800">{u.name}</div>
                                                    <div className="text-xs text-slate-400">{u.email}</div>
                                                </div>
                                            </td>
                                            <td className="p-4">
                                                <span className="px-2 py-1 bg-slate-100 rounded text-xs font-bold capitalize text-slate-600">{u.role}</span>
                                            </td>
                                            <td className="p-4">
                                                <span className={`px-2 py-1 rounded text-xs font-bold capitalize ${u.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>{u.status}</span>
                                            </td>
                                            <td className="p-4">
                                                <button onClick={() => toggleUserStatus(u)} className={`text-xs font-bold px-3 py-1 rounded text-white transition-colors ${u.status === 'active' ? 'bg-red-500 hover:bg-red-600' : 'bg-green-500 hover:bg-green-600'}`}>
                                                    {u.status === 'active' ? 'Block' : 'Unblock'}
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                    {users.filter(u => u.name.toLowerCase().includes(userSearch.toLowerCase()) || u.email.toLowerCase().includes(userSearch.toLowerCase())).length === 0 && (
                                        <tr>
                                            <td colSpan={4} className="p-8 text-center text-slate-400">No users found matching "{userSearch}"</td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {tab === 'payments' && (
                    <div className="max-w-2xl">
                        <h2 className="text-2xl font-bold mb-6">Payment Configuration</h2>
                        <div className="bg-white p-6 rounded-2xl shadow-sm space-y-4">
                            <div>
                                <label className="block text-sm font-bold text-slate-600 mb-2">Card Number</label>
                                <input className="input-field border" value={editConfig.paymentCardNumber} onChange={e => setEditConfig({...editConfig, paymentCardNumber: e.target.value})} />
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-slate-600 mb-2">Card Holder Name</label>
                                <input className="input-field border" value={editConfig.paymentCardName} onChange={e => setEditConfig({...editConfig, paymentCardName: e.target.value})} />
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-slate-600 mb-2">Description / Bank</label>
                                <input className="input-field border" value={editConfig.paymentCardDesc} onChange={e => setEditConfig({...editConfig, paymentCardDesc: e.target.value})} />
                            </div>
                            <div className="pt-4 border-t">
                                <button onClick={saveConfig} className="bg-violet-700 text-white px-8 py-3 rounded-xl font-bold hover:bg-violet-800 transition flex items-center gap-2">
                                    <Icons.Check size={20} /> Save Details
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {tab === 'settings' && (
                    <div className="max-w-4xl">
                         <h2 className="text-2xl font-bold mb-6">Pricing & Features</h2>
                         <div className="grid grid-cols-2 gap-6">
                            <div className="bg-white p-6 rounded-2xl shadow-sm">
                                <h3 className="font-bold mb-4 flex items-center gap-2"><Icons.Tag size={20}/> Listing Plans</h3>
                                <div className="space-y-4">
                                    <div>
                                        <label className="text-sm text-slate-500">Simple Plan (UZS)</label>
                                        <input type="number" className="input-field border" value={editConfig.planPriceSimple} onChange={e => setEditConfig({...editConfig, planPriceSimple: Number(e.target.value)})} />
                                    </div>
                                    <div>
                                        <label className="text-sm text-slate-500">Pro Plan (UZS)</label>
                                        <input type="number" className="input-field border" value={editConfig.planPricePro} onChange={e => setEditConfig({...editConfig, planPricePro: Number(e.target.value)})} />
                                    </div>
                                    <div>
                                        <label className="text-sm text-slate-500">Global Discount (%)</label>
                                        <input type="number" className="input-field border" value={editConfig.planDiscount} onChange={e => setEditConfig({...editConfig, planDiscount: Number(e.target.value)})} />
                                    </div>
                                </div>
                            </div>
                            <div className="bg-white p-6 rounded-2xl shadow-sm">
                                <h3 className="font-bold mb-4 flex items-center gap-2"><Icons.Coins size={20}/> Paid Features (Optional)</h3>
                                <div className="space-y-4">
                                    <div>
                                        <label className="text-sm text-slate-500">Story Placement (UZS)</label>
                                        <input type="number" className="input-field border" value={editConfig.priceStory} onChange={e => setEditConfig({...editConfig, priceStory: Number(e.target.value)})} />
                                    </div>
                                    <div>
                                        <label className="text-sm text-slate-500">Listing Boost 7 Days (UZS)</label>
                                        <input type="number" className="input-field border" value={editConfig.priceBoost} onChange={e => setEditConfig({...editConfig, priceBoost: Number(e.target.value)})} />
                                    </div>
                                     <div>
                                        <label className="text-sm text-slate-500">Verified Badge (UZS)</label>
                                        <input type="number" className="input-field border" value={editConfig.priceVerifiedBadge} onChange={e => setEditConfig({...editConfig, priceVerifiedBadge: Number(e.target.value)})} />
                                    </div>
                                </div>
                            </div>
                         </div>
                         <button onClick={saveConfig} className="mt-6 bg-violet-700 text-white px-8 py-3 rounded-xl font-bold hover:bg-violet-800 transition">Save All Settings</button>
                    </div>
                )}

                {tab === 'profile' && (
                    <div className="max-w-xl">
                        <h2 className="text-2xl font-bold mb-6">Admin Profile</h2>
                        <div className="bg-white p-6 rounded-2xl shadow-sm space-y-4">
                             <div className="flex items-center gap-4 mb-4">
                                 <div className="w-20 h-20 bg-violet-200 rounded-full flex items-center justify-center text-violet-700 font-bold text-3xl">
                                     {user.avatar ? <img src={user.avatar} className="w-full h-full rounded-full object-cover"/> : "A"}
                                 </div>
                                 <div>
                                     <p className="font-bold text-lg">{user.name}</p>
                                     <p className="text-slate-500">{user.email}</p>
                                 </div>
                             </div>
                             <div>
                                 <label className="block text-sm font-bold text-slate-600 mb-2">Change Avatar URL</label>
                                 <input className="input-field border" placeholder="https://..." value={profileForm.avatar} onChange={e => setProfileForm({...profileForm, avatar: e.target.value})} />
                             </div>
                             <div>
                                 <label className="block text-sm font-bold text-slate-600 mb-2">New Password</label>
                                 <input className="input-field border" type="password" placeholder="Leave empty to keep current" value={profileForm.pass} onChange={e => setProfileForm({...profileForm, pass: e.target.value})} />
                             </div>
                             <button onClick={updateAdminProfile} className="bg-violet-700 text-white px-6 py-3 rounded-xl font-bold">Update Profile</button>
                        </div>
                    </div>
                )}

                 {tab === 'banners' && (
                    <div>
                        <h2 className="text-2xl font-bold mb-6">Manage Banners</h2>
                         <div className="bg-white p-6 rounded-3xl shadow-sm mb-6 flex gap-4 items-end">
                            <label className="w-32 h-32 bg-slate-100 rounded-xl flex items-center justify-center cursor-pointer border-2 border-dashed">
                                {newBanner.image ? <img src={newBanner.image} className="w-full h-full object-cover rounded-xl"/> : <Icons.Upload />}
                                <input type="file" className="hidden" onChange={handleBannerUpload} />
                            </label>
                            <div className="flex-1">
                                <input className="input-field mb-2" placeholder="Target Link (https://...)" value={newBanner.link} onChange={e => setNewBanner({...newBanner, link: e.target.value})} />
                                <button onClick={() => { 
                                    if(newBanner.image) { 
                                        addBanner({id: Math.random().toString(), active: true, order: banners.length + 1, ...newBanner}); 
                                        setNewBanner({link:'', image:''}); 
                                    } 
                                }} className="bg-violet-700 text-white px-6 py-3 rounded-xl font-bold">Add Banner</button>
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            {banners.map(b => (
                                <div key={b.id} className="relative rounded-xl overflow-hidden group h-40">
                                    <img src={b.image} className="w-full h-full object-cover" />
                                    <button onClick={() => removeBanner(b.id)} className="absolute top-2 right-2 bg-red-500 text-white p-2 rounded-full shadow-lg"><Icons.Trash size={16}/></button>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {tab === 'listings' && (
                     <div className="space-y-4">
                        {properties.filter(p => p.status === 'pending_approval' || p.status === 'payment_pending').map(p => (
                            <div key={p.id} className="bg-white p-4 rounded-xl shadow-sm flex gap-4">
                                <img src={p.images[0]} className="w-24 h-24 object-cover rounded-lg"/>
                                <div className="flex-1">
                                    <h3 className="font-bold">{p.title}</h3>
                                    <p className="text-sm text-slate-500">{p.status}</p>
                                    <div className="flex gap-2 mt-2">
                                        <button onClick={() => updatePropertyStatus(p.id, 'active')} className="px-3 py-1 bg-green-500 text-white rounded font-bold text-xs">Approve</button>
                                        <button onClick={() => updatePropertyStatus(p.id, 'rejected')} className="px-3 py-1 bg-red-500 text-white rounded font-bold text-xs">Reject</button>
                                    </div>
                                </div>
                                {p.paymentReceipt && (
                                    <a href={p.paymentReceipt} target="_blank" rel="noopener noreferrer" className="w-24 h-24 object-cover border rounded-lg block relative group">
                                        <img src={p.paymentReceipt} className="w-full h-full object-cover"/>
                                        <div className="absolute inset-0 bg-black/30 flex items-center justify-center opacity-0 group-hover:opacity-100 transition">
                                            <Icons.Eye className="text-white" size={20}/>
                                        </div>
                                    </a>
                                )}
                            </div>
                        ))}
                        {properties.filter(p => p.status === 'pending_approval' || p.status === 'payment_pending').length === 0 && <p className="text-center text-slate-400 p-8">No pending listings.</p>}
                     </div>
                )}
            </div>
        </div>
    );
};

export default function App() {
  const [showSplash, setShowSplash] = useState(true);

  return (
    <AppProvider>
      <HashRouter>
        {showSplash && <SplashScreen onFinish={() => setShowSplash(false)} />}
        <div className={`min-h-screen bg-slate-50 font-sans text-slate-900 antialiased selection:bg-violet-200 selection:text-violet-900 transition-opacity duration-500 ${showSplash ? 'opacity-0' : 'opacity-100'}`}>
          <Routes>
            <Route path="/login" element={<AuthPage type="login" />} />
            <Route path="/register" element={<AuthPage type="register" />} />
            <Route path="/add" element={<AddListingWizard />} />
            <Route path="/admin" element={<AdminPanel />} />
            <Route path="/chat" element={<ChatPage />} />
            <Route path="/explore" element={<ExplorePage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/map" element={<MapPage />} />
            <Route path="*" element={
              <>
                <Routes>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/property/:id" element={<PropertyDetailPage />} />
                </Routes>
                <BottomNav />
              </>
            } />
          </Routes>
        </div>
        <style>{`
            .input-field { width: 100%; padding: 1rem; background-color: #F8FAFC; border-radius: 0.75rem; outline: none; transition: all; }
            .input-field:focus { background-color: #fff; box-shadow: 0 0 0 2px #7C3AED; }
            @keyframes slideUp { from { transform: translateY(100%); } to { transform: translateY(0); } }
            .animate-slide-up { animation: slideUp 0.3s ease-out; }
        `}</style>
      </HashRouter>
    </AppProvider>
  );
}