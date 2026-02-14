
import React, { createContext, useContext, useState, useEffect } from 'react';
import { HashRouter as Router, Routes, Route } from 'react-router-dom';
import Header from './components/Header';
import Hero from './components/Hero';
import About from './components/About';
import Services from './components/Services';
import Treatments from './components/Treatments';
import Equipment from './components/Equipment';
import Footer from './components/Footer';

import AboutPage from './pages/AboutPage';
import TeamPage, { teamData as initialTeam } from './pages/TeamPage';
import TeamMemberPage from './pages/TeamMemberPage';
import ServicesPage from './pages/ServicesPage';
import PricePage from './pages/PricePage';
import BlogPage from './pages/BlogPage';
import BlogPostPage from './pages/BlogPostPage';
import ContactPage from './pages/ContactPage';
import AdminPage from './pages/AdminPage';
import { translations as initialTranslations } from './i18n';
import { API } from './api';

type Language = 'ka' | 'en';

interface ContentContextType {
  lang: Language;
  setLang: (lang: Language) => void;
  siteData: any;
  setSiteData: (data: any) => void;
  team: any[];
  setTeam: (team: any[]) => void;
  leads: any[];
  setLeads: (leads: any[]) => void;
  saveChanges: () => Promise<void>;
}

export const LanguageContext = createContext<ContentContextType | null>(null);

const HomePage: React.FC = () => {
  return (
    <main className="min-h-screen">
      <Hero />
      <About />
      <Services />
      <Treatments />
      <Equipment />
    </main>
  );
};

const App: React.FC = () => {
  const [lang, setLangState] = useState<Language>(() => (localStorage.getItem('site-lang') as Language) || 'ka');
  const [siteData, setSiteData] = useState(initialTranslations);
  const [team, setTeam] = useState(initialTeam);
  const [leads, setLeads] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const init = async () => {
      // იტვირთება გლობალური მონაცემები სერვერიდან
      const [content, teamList, leadsList] = await Promise.all([
        API.getContent(initialTranslations),
        API.getTeam(initialTeam),
        API.getLeads()
      ]);
      setSiteData(content);
      setTeam(teamList);
      setLeads(leadsList);
      setLoading(false);
    };
    init();
  }, []);

  const saveChanges = async () => {
    // ეს ფუნქცია გამოიძახება ადმინ პანელიდან
    await Promise.all([
      API.updateContent(siteData),
      API.updateTeam(team)
    ]);
  };

  const setLang = (newLang: Language) => {
    setLangState(newLang);
    localStorage.setItem('site-lang', newLang);
  };

  if (loading) return (
    <div className="h-screen w-full flex flex-col items-center justify-center bg-white">
      <img src="https://framerusercontent.com/images/0RLn6DL4qHZwAL47gzRU28dnWk.png" className="h-12 mb-8 animate-pulse" alt="Logo" />
      <div className="w-48 h-1 bg-gray-100 rounded-full overflow-hidden">
        <div className="w-full h-full bg-[#005a5a] origin-left animate-[loading_1.5s_ease-in-out_infinite]" />
      </div>
      <style>{`@keyframes loading { 0% { transform: scaleX(0); } 50% { transform: scaleX(1); } 100% { transform: scaleX(0); transform-origin: right; } }`}</style>
    </div>
  );

  return (
    <LanguageContext.Provider value={{ lang, setLang, siteData, setSiteData, team, setTeam, leads, setLeads, saveChanges }}>
      <Router>
        <div className="flex flex-col min-h-screen">
          <Routes>
            <Route path="/admin" element={<AdminPage />} />
            <Route path="*" element={
              <>
                <Header />
                <Routes>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/about-us" element={<AboutPage />} />
                  <Route path="/team" element={<TeamPage />} />
                  <Route path="/team/:id" element={<TeamMemberPage />} />
                  <Route path="/services" element={<ServicesPage />} />
                  <Route path="/price" element={<PricePage />} />
                  <Route path="/blog" element={<BlogPage />} />
                  <Route path="/blog/:id" element={<BlogPostPage />} />
                  <Route path="/contact" element={<ContactPage />} />
                </Routes>
                <Footer />
              </>
            } />
          </Routes>
        </div>
      </Router>
    </LanguageContext.Provider>
  );
};

export default App;
