
import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import Footer from './components/Footer';
import Hero from './components/Hero';
import Directory from './components/Directory';
import RegistrationForm from './components/RegistrationForm';
import SuccessScreen from './components/SuccessScreen';
import AuthModal from './components/AuthModal';
import { AppView, Business, User } from './types';
import { supabase } from './lib/supabase';

const App: React.FC = () => {
  const [view, setView] = useState<AppView>('home');
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [lastRegistered, setLastRegistered] = useState<Business | null>(null);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [pendingAction, setPendingAction] = useState<(() => void) | null>(null);
  const [loading, setLoading] = useState(true);

  // Initialize Auth & Data
  useEffect(() => {
    // 1. Handle Auth State
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        setCurrentUser({
          id: session.user.id,
          email: session.user.email!,
          name: session.user.user_metadata?.name || session.user.email?.split('@')[0] || 'User'
        });
      }
      setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        setCurrentUser({
          id: session.user.id,
          email: session.user.email!,
          name: session.user.user_metadata?.name || session.user.email?.split('@')[0] || 'User'
        });
      } else {
        setCurrentUser(null);
      }
    });

    // 2. Initial Fetch
    fetchBusinesses();

    return () => subscription.unsubscribe();
  }, []);

  const fetchBusinesses = async () => {
    const { data, error } = await supabase
      .from('businesses')
      .select('*')
      .eq('is_published', true)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching businesses:', error);
    } else if (data) {
      // Map snake_case from DB to camelCase for UI
      const mapped: Business[] = data.map(item => ({
        id: item.id,
        ownerId: item.owner_id,
        name: item.name,
        category: item.category,
        description: item.description,
        website: item.website,
        email: item.email,
        logo: item.logo || '',
        location: item.location,
        isPublished: item.is_published,
        createdAt: new Date(item.created_at).getTime()
      }));
      setBusinesses(mapped);
    }
  };

  const handleAuthSuccess = () => {
    setIsAuthModalOpen(false);
    if (pendingAction) {
      pendingAction();
      setPendingAction(null);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setCurrentUser(null);
    setView('home');
  };

  const startRegistration = () => {
    if (!currentUser) {
      setPendingAction(() => () => setView('register'));
      setIsAuthModalOpen(true);
    } else {
      setView('register');
    }
  };

  const handleRegisterSuccess = (newBusiness: Business) => {
    setBusinesses(prev => [newBusiness, ...prev]);
    setLastRegistered(newBusiness);
    setView('success');
  };

  const renderContent = () => {
    if (loading) {
      return (
        <div className="flex items-center justify-center min-h-[60vh]">
          <i className="fas fa-spinner fa-spin text-4xl text-lime-500"></i>
        </div>
      );
    }

    switch (view) {
      case 'home':
        return <Hero onStart={startRegistration} onBrowse={() => setView('browse')} />;
      case 'browse':
        return <Directory businesses={businesses} />;
      case 'register':
        return <RegistrationForm currentUser={currentUser} onCancel={() => setView('home')} onSuccess={handleRegisterSuccess} />;
      case 'success':
        return <SuccessScreen business={lastRegistered} onDone={() => setView('browse')} />;
      default:
        return <Hero onStart={startRegistration} onBrowse={() => setView('browse')} />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col transition-colors duration-300">
      <Header 
        currentView={view} 
        setView={setView} 
        currentUser={currentUser} 
        onLogin={() => setIsAuthModalOpen(true)}
        onLogout={handleLogout}
        onRegister={startRegistration}
      />
      
      <main className="flex-grow pt-20">
        <div key={view} className="animate__animated animate__fadeIn animate__faster">
          {renderContent()}
        </div>
      </main>
      
      <Footer />

      <AuthModal 
        isOpen={isAuthModalOpen} 
        onClose={() => {
          setIsAuthModalOpen(false);
          setPendingAction(null);
        }} 
        onAuthSuccess={handleAuthSuccess} 
      />
    </div>
  );
};

export default App;
