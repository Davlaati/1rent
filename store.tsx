import React, { createContext, useContext, useState, useEffect, PropsWithChildren } from 'react';
import { User, Property, Message, BannerAd, SystemConfig, Language, UserRole, ListingStatus, Booking, Currency, Notification, Story, TrafficRequest } from './types';
import { INITIAL_CONFIG } from './constants';

interface AppState {
  user: User | null;
  users: User[];
  properties: Property[];
  messages: Message[];
  banners: BannerAd[];
  stories: Story[];
  trafficRequests: TrafficRequest[];
  bookings: Booking[];
  config: SystemConfig;
  language: Language;
  currency: Currency;
  notifications: Notification[];
  
  // Auth
  login: (email: string, pass: string) => boolean;
  register: (user: Omit<User, 'id' | 'status' | 'joinedAt' | 'favorites'>) => void;
  updateProfile: (userId: string, data: Partial<User>) => void;
  logout: () => void;
  
  // Actions
  setLanguage: (lang: Language) => void;
  setCurrency: (curr: Currency) => void;
  toggleFavorite: (propertyId: string) => void;
  
  addProperty: (property: Omit<Property, 'id' | 'status' | 'createdAt' | 'views' | 'isPromoted' | 'isFlagged'>) => void;
  updatePropertyStatus: (id: string, status: ListingStatus) => void;
  updateProperty: (id: string, data: Partial<Property>) => void;
  repostProperty: (id: string) => void; // Updates repostedAt
  deleteProperty: (id: string) => void;
  flagProperty: (id: string, isFlagged: boolean) => void;
  incrementViews: (id: string) => void;
  
  updateConfig: (cfg: Partial<SystemConfig>) => void;
  
  addBanner: (banner: BannerAd) => void;
  removeBanner: (id: string) => void;
  
  // Stories
  addStory: (story: Omit<Story, 'id' | 'createdAt' | 'viewedBy'>) => void;
  deleteStory: (id: string) => void;
  markStoryViewed: (id: string) => void;

  // Traffic
  requestTraffic: (req: Omit<TrafficRequest, 'id' | 'status' | 'createdAt'>) => void;
  resolveTrafficRequest: (id: string, status: 'approved' | 'rejected', durationDays?: number) => void;

  sendMessage: (msg: Omit<Message, 'id' | 'timestamp' | 'isRead'>) => void;
  markMessagesRead: (senderId: string, receiverId: string) => void;
  addBooking: (booking: Omit<Booking, 'id' | 'status' | 'createdAt'>) => void;
  submitVerification: (docs: { passport?: string; deed?: string }) => void;
  verifyUser: (userId: string, status: 'verified' | 'rejected') => void;
  
  // Notifications
  addNotification: (userId: string, title: string, message: string, type?: 'info' | 'success' | 'warning' | 'error') => void;
  markNotificationRead: (id: string) => void;
  clearNotifications: () => void;
}

const AppContext = createContext<AppState | undefined>(undefined);

// Helper to persist to localStorage with error handling for quota
const usePersist = <T,>(key: string, initial: T): [T, React.Dispatch<React.SetStateAction<T>>] => {
  const [state, setState] = useState<T>(() => {
    try {
      const saved = localStorage.getItem(key);
      return saved ? JSON.parse(saved) : initial;
    } catch (e) {
      console.error("Storage parse error", e);
      return initial;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(state));
    } catch (e) {
      if (e instanceof DOMException && 
          (e.name === 'QuotaExceededError' || e.name === 'NS_ERROR_DOM_QUOTA_REACHED')) {
        console.warn("LocalStorage quota exceeded. Data will not be persisted.", e);
      } else {
        console.error("LocalStorage save error:", e);
      }
    }
  }, [key, state]);

  return [state, setState];
};

export const AppProvider = ({ children }: PropsWithChildren<{}>) => {
  const [user, setUser] = usePersist<User | null>('1rent_current_user', null);
  const [users, setUsers] = usePersist<User[]>('1rent_users', []);
  const [properties, setProperties] = usePersist<Property[]>('1rent_properties', []);
  const [messages, setMessages] = usePersist<Message[]>('1rent_messages', []);
  const [banners, setBanners] = usePersist<BannerAd[]>('1rent_banners', [
    {id: '1', image: 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&q=80&w=1000', link: '#', active: true, order: 1},
    {id: '2', image: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&q=80&w=1000', link: '#', active: true, order: 2}
  ]);
  const [stories, setStories] = usePersist<Story[]>('1rent_stories', []);
  const [trafficRequests, setTrafficRequests] = usePersist<TrafficRequest[]>('1rent_traffic_requests', []);
  const [bookings, setBookings] = usePersist<Booking[]>('1rent_bookings', []);
  const [config, setConfig] = usePersist<SystemConfig>('1rent_config', INITIAL_CONFIG);
  const [language, setLanguage] = usePersist<Language>('1rent_language', Language.UZ);
  const [currency, setCurrency] = usePersist<Currency>('1rent_currency', 'UZS');
  const [notifications, setNotifications] = usePersist<Notification[]>('1rent_notifications', []);

  // Notifications Logic
  const addNotification = (userId: string, title: string, message: string, type: 'info' | 'success' | 'warning' | 'error' = 'info') => {
      const newNotif: Notification = {
          id: Math.random().toString(36).substr(2, 9),
          userId,
          title,
          message,
          type,
          isRead: false,
          timestamp: Date.now()
      };
      setNotifications(prev => [newNotif, ...prev]);
  };

  const markNotificationRead = (id: string) => {
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n));
  };

  const clearNotifications = () => {
      if (user) {
          setNotifications(prev => prev.filter(n => n.userId !== user.id));
      }
  };

  // Auth Logic
  const login = (email: string, pass: string) => {
    // STRICT ADMIN CREDENTIALS
    if (email === 'admin@1rent.uz' && pass === '337520209') {
        const admin: User = { 
            id: 'admin', name: 'Super Admin', email, role: UserRole.ADMIN, status: 'active', joinedAt: Date.now(), isVerified: true, walletBalance: 0, listingsCount: 0, favorites: [] 
        };
        setUser(admin);
        return true;
    }

    const found = users.find(u => u.email === email && u.password === pass);
    if (found) {
        setUser({...found, lastActive: Date.now()});
        setUsers(prev => prev.map(u => u.id === found.id ? {...u, lastActive: Date.now()} : u));
        return true;
    }
    return false;
  };

  const register = (newUser: Omit<User, 'id' | 'status' | 'joinedAt' | 'favorites'>) => {
    const userObj: User = {
        ...newUser,
        id: Math.random().toString(36).substr(2, 9),
        status: 'active',
        joinedAt: Date.now(),
        isVerified: false,
        walletBalance: 0,
        listingsCount: 0,
        favorites: [],
        lastActive: Date.now()
    };
    setUsers(prev => [...prev, userObj]);
    setUser(userObj);
  };

  const updateProfile = (userId: string, data: Partial<User>) => {
      const updated = (u: User) => ({ ...u, ...data });
      setUsers(prev => prev.map(u => u.id === userId ? updated(u) : u));
      if (user?.id === userId) {
          setUser(prev => prev ? updated(prev) : null);
      }
  };

  const logout = () => setUser(null);

  const toggleFavorite = (propertyId: string) => {
      if (!user) return;
      const isFav = user.favorites.includes(propertyId);
      const newFavs = isFav ? user.favorites.filter(id => id !== propertyId) : [...user.favorites, propertyId];
      
      const updatedUser = { ...user, favorites: newFavs };
      setUser(updatedUser);
      setUsers(prev => prev.map(u => u.id === user.id ? updatedUser : u));
  };

  // Property Logic
  const addProperty = (data: Omit<Property, 'id' | 'status' | 'createdAt' | 'views' | 'isPromoted' | 'isFlagged'>) => {
    const newProp: Property = {
        ...data,
        id: Math.random().toString(36).substr(2, 9),
        status: 'payment_pending',
        isPromoted: false,
        isFlagged: false,
        createdAt: Date.now(),
        views: 0,
        isNegotiable: true
    };
    setProperties(prev => [newProp, ...prev]);
  };

  const updatePropertyStatus = (id: string, status: ListingStatus) => {
      setProperties(prev => prev.map(p => {
          if (p.id !== id) return p;
          
          if (status === 'active') {
             addNotification(p.ownerId, 'Listing Approved', `Your listing "${p.title}" is now active!`, 'success');
          } else if (status === 'rejected') {
             addNotification(p.ownerId, 'Listing Rejected', `Your listing "${p.title}" was rejected.`, 'error');
          }

          const updates: Partial<Property> = { status };
          if (status === 'active' && p.plan === 'pro') {
              updates.isPromoted = true;
          }
          return { ...p, ...updates };
      }));
  };

  const updateProperty = (id: string, data: Partial<Property>) => {
      setProperties(prev => prev.map(p => {
          if (p.id !== id) return p;
          const updated = { ...p, ...data };
          if (data.price && data.price !== p.price) {
              users.forEach(u => {
                  if (u.favorites.includes(id)) {
                      addNotification(u.id, 'Price Update', `Price for "${p.title}" changed to $${data.price}.`, 'info');
                  }
              });
          }
          return updated;
      }));
  };

  const repostProperty = (id: string) => {
      setProperties(prev => prev.map(p => 
          p.id === id ? { ...p, repostedAt: Date.now() } : p
      ));
      const p = properties.find(p => p.id === id);
      if(p) addNotification(p.ownerId, 'Reposted', `"${p.title}" has been reposted to top!`, 'success');
  };

  const deleteProperty = (id: string) => {
      setProperties(prev => prev.filter(p => p.id !== id));
  };

  const flagProperty = (id: string, isFlagged: boolean) => {
      setProperties(prev => prev.map(p => p.id === id ? { ...p, isFlagged } : p));
  };

  const incrementViews = (id: string) => {
      setProperties(prev => prev.map(p => 
          p.id === id ? { ...p, views: (p.views || 0) + 1 } : p
      ));
  };

  const updateConfig = (cfg: Partial<SystemConfig>) => {
      setConfig(prev => ({ ...prev, ...cfg }));
  };

  const addBanner = (banner: BannerAd) => setBanners(prev => [...prev, banner]);
  const removeBanner = (id: string) => setBanners(prev => prev.filter(b => b.id !== id));

  // Stories Logic
  const addStory = (story: Omit<Story, 'id' | 'createdAt' | 'viewedBy'>) => {
      const newStory: Story = {
          ...story,
          id: Math.random().toString(36).substr(2, 9),
          createdAt: Date.now(),
          viewedBy: []
      };
      setStories(prev => [...prev, newStory]);
  };

  const deleteStory = (id: string) => {
      setStories(prev => prev.filter(s => s.id !== id));
  };

  const markStoryViewed = (id: string) => {
      if(!user) return;
      setStories(prev => prev.map(s => {
          if (s.id !== id) return s;
          if (s.viewedBy?.includes(user.id)) return s;
          return { ...s, viewedBy: [...(s.viewedBy || []), user.id] };
      }));
  };

  // Traffic Logic
  const requestTraffic = (req: Omit<TrafficRequest, 'id' | 'status' | 'createdAt'>) => {
      const newReq: TrafficRequest = {
          ...req,
          id: Math.random().toString(36).substr(2, 9),
          status: 'pending',
          createdAt: Date.now()
      };
      setTrafficRequests(prev => [...prev, newReq]);
  };

  const resolveTrafficRequest = (id: string, status: 'approved' | 'rejected', durationDays = 7) => {
      setTrafficRequests(prev => prev.map(r => r.id === id ? { ...r, status } : r));
      const req = trafficRequests.find(r => r.id === id);
      if (!req) return;

      if (status === 'approved') {
          addNotification(req.userId, 'Traffic Approved', 'Your traffic boost is now active!', 'success');
          
          const expiry = Date.now() + (durationDays * 24 * 60 * 60 * 1000);
          
          if (req.type === 'story') {
              const prop = properties.find(p => p.id === req.propertyId);
              if (prop) {
                  addStory({
                      propertyId: prop.id,
                      image: prop.images[0],
                      duration: 30,
                      active: true,
                      order: 0,
                      expiresAt: expiry
                  });
              }
          } else if (req.type === 'highlight') {
              updateProperty(req.propertyId, { isHighlighted: true, trafficExpiry: expiry });
          } else if (req.type === 'top_placement') {
              updateProperty(req.propertyId, { isTopPlacement: true, trafficExpiry: expiry });
          } else if (req.type === 'repost') {
              repostProperty(req.propertyId);
          }
      } else {
          addNotification(req.userId, 'Traffic Rejected', 'Your request was declined.', 'error');
      }
  };

  // Chat
  const sendMessage = (msg: Omit<Message, 'id' | 'timestamp' | 'isRead'>) => {
      const newMsg: Message = {
          ...msg,
          id: Math.random().toString(36).substr(2, 9),
          timestamp: Date.now(),
          isRead: false
      };
      setMessages(prev => [...prev, newMsg]);
      addNotification(msg.receiverId, 'New Message', 'You have a new message.', 'info');
  };

  const markMessagesRead = (senderId: string, receiverId: string) => {
      setMessages(prev => prev.map(m => 
          (m.senderId === senderId && m.receiverId === receiverId) ? { ...m, isRead: true } : m
      ));
  };
  
  // Bookings
  const addBooking = (booking: Omit<Booking, 'id' | 'status' | 'createdAt'>) => {
      const newBooking: Booking = {
          ...booking,
          id: Math.random().toString(36).substr(2, 9),
          status: 'pending',
          createdAt: Date.now()
      };
      setBookings(prev => [...prev, newBooking]);
      
      const prop = properties.find(p => p.id === booking.propertyId);
      if (prop) {
          addNotification(prop.ownerId, 'New Booking Request', 'Someone wants to view your property.', 'info');
      }
  };

  // Verification
  const submitVerification = (docs: { passport?: string; deed?: string }) => {
    if (!user) return;
    
    const updatedUser: User = {
        ...user,
        verificationDocs: {
            ...docs,
            status: 'pending',
            submittedAt: Date.now()
        }
    };

    setUser(updatedUser);
    setUsers(prev => prev.map(u => u.id === user.id ? updatedUser : u));
  };

  const verifyUser = (userId: string, status: 'verified' | 'rejected') => {
      if (status === 'verified') addNotification(userId, 'Verification', 'Your account has been verified!', 'success');
      else addNotification(userId, 'Verification', 'Your verification was rejected.', 'error');

      setUsers(prev => prev.map(u => {
          if (u.id !== userId) return u;
          return {
              ...u,
              isVerified: status === 'verified',
              verificationDocs: u.verificationDocs ? { ...u.verificationDocs, status } : undefined
          };
      }));
  };

  return (
    <AppContext.Provider value={{
      user, users, properties, messages, banners, stories, trafficRequests, bookings, config, language, currency, notifications,
      login, register, logout, setLanguage, setCurrency, toggleFavorite, updateProfile,
      addProperty, updatePropertyStatus, updateProperty, repostProperty, deleteProperty, flagProperty, updateConfig,
      addBanner, removeBanner, addStory, deleteStory, markStoryViewed, requestTraffic, resolveTrafficRequest,
      sendMessage, markMessagesRead, addBooking, incrementViews,
      submitVerification, verifyUser,
      addNotification, markNotificationRead, clearNotifications
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error("useApp must be used within AppProvider");
  return context;
};