
import React, { useState, useContext, useCallback } from 'react';
import { LanguageContext } from '../App';
import { API } from '../api';

const AdminPage: React.FC = () => {
  const context = useContext(LanguageContext);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [loginData, setLoginData] = useState({ user: '', pass: '' });
  const [activeTab, setActiveTab] = useState<'overview' | 'hero' | 'about' | 'services' | 'team' | 'pricing' | 'blog' | 'footer' | 'leads'>('overview');
  const [isSaving, setIsSaving] = useState(false);
  const [saveNote, setSaveNote] = useState<{ type: 'success' | 'error' | 'info', text: string } | null>(null);

  if (!context) return null;
  const { siteData, setSiteData, team, setTeam, leads, setLeads } = context;

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (loginData.user === 'smile' && loginData.pass === 'smile2026') {
      setIsLoggedIn(true);
    } else {
      alert('წვდომა უარყოფილია!');
    }
  };

  const notify = (text: string, type: 'success' | 'error' | 'info' = 'success') => {
    setSaveNote({ text, type });
    setTimeout(() => setSaveNote(null), 4000);
  };

  const publishData = async () => {
    setIsSaving(true);
    try {
      const res = await Promise.all([API.updateContent(siteData), API.updateTeam(team)]);
      if (res.every(r => r.ok)) {
        notify('მონაცემები სრულად დასინქრონირდა Supabase Cloud-ზე!');
      } else {
        notify('სინქრონიზაციისას დაფიქსირდა შეცდომა', 'error');
      }
    } catch (e) {
      notify('კავშირის შეცდომა', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const updateNested = useCallback((path: string, value: any) => {
    setSiteData((prev: any) => {
      const next = JSON.parse(JSON.stringify(prev));
      const keys = path.split('.');
      let current = next;
      for (let i = 0; i < keys.length - 1; i++) {
        if (!current[keys[i]]) current[keys[i]] = {};
        current = current[keys[i]];
      }
      current[keys[keys.length - 1]] = value;
      return next;
    });
  }, [setSiteData]);

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center p-8">
        <div className="bg-white p-12 md:p-16 rounded-[4rem] shadow-2xl w-full max-w-lg text-center transform transition-all hover:scale-[1.01]">
          <img src="https://framerusercontent.com/images/0RLn6DL4qHZwAL47gzRU28dnWk.png" className="h-12 mx-auto mb-12" alt="Logo" />
          <h2 className="text-2xl font-black uppercase tracking-tighter mb-8 text-gray-900">Supabase CMS Console</h2>
          <form onSubmit={handleLogin} className="space-y-5">
            <input type="text" className="w-full p-5 bg-gray-50 rounded-2xl font-bold outline-none border-2 border-transparent focus:border-[#005a5a] transition-all" placeholder="Username" onChange={e => setLoginData({...loginData, user: e.target.value})} />
            <input type="password" className="w-full p-5 bg-gray-50 rounded-2xl font-bold outline-none border-2 border-transparent focus:border-[#005a5a] transition-all" placeholder="Password" onChange={e => setLoginData({...loginData, pass: e.target.value})} />
            <button className="w-full py-6 bg-[#005a5a] text-white font-black rounded-2xl uppercase tracking-[0.2em] hover:bg-black transition-all shadow-xl active:scale-95">Sync & Enter</button>
          </form>
        </div>
      </div>
    );
  }

  const InputPair = ({ label, path, isTextArea = false }: { label: string, path: string, isTextArea?: boolean }) => {
    const getVal = (lang: string) => {
      const keys = path.split('.');
      let cur = siteData[lang];
      for (const k of keys) { if (!cur || !cur[k]) return ""; cur = cur[k]; }
      return cur;
    };

    return (
      <div className="bg-white p-8 md:p-10 rounded-[3rem] border border-gray-100 shadow-sm space-y-8 hover:shadow-md transition-shadow">
        <h4 className="text-[10px] font-black uppercase text-gray-400 tracking-[0.3em] ml-2 flex items-center gap-3">
           <span className="w-2 h-2 rounded-full bg-teal-500 animate-pulse" /> {label}
        </h4>
        <div className="grid md:grid-cols-2 gap-10">
          <div className="space-y-3">
             <label className="text-[9px] font-black text-teal-600 uppercase tracking-widest ml-1">KA Version</label>
             {isTextArea ? (
               <textarea value={getVal('ka')} onChange={e => updateNested(`ka.${path}`, e.target.value)} rows={4} className="w-full p-5 bg-gray-50 rounded-2xl font-medium outline-none focus:ring-2 focus:ring-teal-500/20 transition-all resize-none" />
             ) : (
               <input value={getVal('ka')} onChange={e => updateNested(`ka.${path}`, e.target.value)} className="w-full p-5 bg-gray-50 rounded-2xl font-bold outline-none focus:ring-2 focus:ring-teal-500/20 transition-all" />
             )}
          </div>
          <div className="space-y-3">
             <label className="text-[9px] font-black text-orange-600 uppercase tracking-widest ml-1">EN Version</label>
             {isTextArea ? (
               <textarea value={getVal('en')} onChange={e => updateNested(`en.${path}`, e.target.value)} rows={4} className="w-full p-5 bg-gray-50 rounded-2xl font-medium outline-none focus:ring-2 focus:ring-orange-500/20 transition-all resize-none" />
             ) : (
               <input value={getVal('en')} onChange={e => updateNested(`en.${path}`, e.target.value)} className="w-full p-5 bg-gray-50 rounded-2xl font-bold outline-none focus:ring-2 focus:ring-orange-500/20 transition-all" />
             )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] flex font-sans">
      {/* CMS SIDEBAR */}
      <div className="w-80 bg-[#0c0c0c] flex flex-col fixed h-full z-[100] shadow-2xl">
        <div className="p-12 border-b border-white/5">
          <img src="https://framerusercontent.com/images/0RLn6DL4qHZwAL47gzRU28dnWk.png" className="h-8 brightness-0 invert" alt="Logo" />
          <div className="mt-6 flex items-center gap-2">
             <div className="w-2 h-2 rounded-full bg-green-500" />
             <span className="text-[8px] font-black text-white/30 uppercase tracking-[0.3em]">Supabase Cloud Connected</span>
          </div>
        </div>
        
        <nav className="flex-1 p-6 space-y-1 overflow-y-auto hide-scrollbar">
          {['overview', 'hero', 'about', 'services', 'team', 'pricing', 'blog', 'footer', 'leads'].map(id => (
            <button key={id} onClick={() => setActiveTab(id as any)} className={`w-full flex items-center gap-5 p-5 rounded-2xl font-black uppercase text-[10px] tracking-widest transition-all ${activeTab === id ? 'bg-[#005a5a] text-white shadow-lg translate-x-2' : 'text-white/30 hover:text-white hover:bg-white/5'}`}>
              <span className={`w-1 h-4 rounded-full ${activeTab === id ? 'bg-white' : 'bg-transparent'}`} />
              {id.toUpperCase()}
            </button>
          ))}
        </nav>

        <div className="p-8 border-t border-white/5 space-y-4">
          <button onClick={publishData} disabled={isSaving} className={`w-full py-5 bg-orange-500 text-white font-black rounded-2xl uppercase tracking-widest text-[10px] shadow-2xl hover:bg-orange-600 active:scale-95 transition-all flex items-center justify-center gap-3 ${isSaving ? 'animate-pulse' : ''}`}>
             {isSaving ? 'UPLOADING...' : '🚀 PUSH TO CLOUD'}
          </button>
          <button onClick={() => setIsLoggedIn(false)} className="w-full text-white/10 font-black uppercase text-[9px] hover:text-red-400 py-2 tracking-widest transition-colors">Logout Console</button>
        </div>
      </div>

      {saveNote && (
        <div className={`fixed top-10 right-10 z-[2000] p-6 rounded-3xl shadow-2xl border flex items-center gap-4 animate-in slide-in-from-right-10 ${
          saveNote.type === 'success' ? 'bg-white border-green-100 text-green-600' : 
          saveNote.type === 'error' ? 'bg-red-50 border-red-100 text-red-600' : 
          'bg-blue-50 border-blue-100 text-blue-600'
        }`}>
          <div className="w-10 h-10 rounded-full bg-current opacity-10 flex items-center justify-center font-bold">
            {saveNote.type === 'success' ? '✓' : '!'}
          </div>
          <p className="font-black uppercase text-[10px] tracking-widest">{saveNote.text}</p>
        </div>
      )}

      <div className="flex-1 ml-80 p-12 lg:p-24 min-h-screen">
        <div className="max-w-5xl mx-auto space-y-20 pb-40">
          <div className="flex justify-between items-end border-b border-gray-100 pb-16">
            <div className="space-y-4">
              <h1 className="text-8xl font-black text-gray-900 uppercase tracking-tighter leading-none">{activeTab}</h1>
              <p className="text-xs font-bold text-gray-400 uppercase tracking-widest ml-1">Real-time DB / Smile Agency</p>
            </div>
          </div>

          <div className="space-y-16">
            {activeTab === 'overview' && (
              <div className="grid md:grid-cols-2 gap-10">
                 <div className="bg-white p-14 rounded-[4rem] shadow-sm border border-gray-100 flex flex-col justify-between aspect-square">
                    <p className="text-[10px] font-black uppercase text-gray-400 tracking-widest">Active Leads</p>
                    <p className="text-[12rem] font-black text-teal-600 leading-none tracking-tighter">{leads.length}</p>
                    <button onClick={() => setActiveTab('leads')} className="text-[10px] font-black uppercase text-gray-900 underline tracking-widest">Open Inbox</button>
                 </div>
                 <div className="bg-[#005a5a] p-14 rounded-[4rem] shadow-2xl text-white flex flex-col justify-between aspect-square">
                    <p className="text-[10px] font-black uppercase text-white/40 tracking-widest">Cloud Sync</p>
                    <div className="space-y-4">
                       <p className="text-5xl font-black uppercase leading-[0.9] tracking-tighter">Global<br/>Database Live</p>
                       <p className="text-xs opacity-50 font-bold tracking-widest">Connected via Supabase</p>
                    </div>
                    <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center">☁️</div>
                 </div>
              </div>
            )}

            {activeTab === 'hero' && (
              <div className="space-y-10">
                <InputPair label="Hero Welcome" path="hero.welcome" />
                <InputPair label="Brand Name" path="hero.agency" />
              </div>
            )}

            {activeTab === 'about' && (
              <div className="space-y-10">
                <InputPair label="Home Short Desc" path="aboutComp.desc" isTextArea />
                <InputPair label="Full Page History" path="aboutPage.historyDesc" isTextArea />
                <InputPair label="Director Quote" path="aboutPage.historyQuote" isTextArea />
              </div>
            )}

            {activeTab === 'services' && (
              <div className="space-y-12">
                {Object.keys(siteData.ka.servicesPage.items).map(key => (
                  <div key={key} className="space-y-8 p-10 bg-gray-50/50 rounded-[4rem] border border-gray-100">
                    <h5 className="text-2xl font-black uppercase text-teal-600 ml-6">{key} Section</h5>
                    <InputPair label="Title" path={`servicesPage.items.${key}.title`} />
                    <InputPair label="Description" path={`servicesPage.items.${key}.desc`} isTextArea />
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'team' && (
              <div className="space-y-12">
                <div className="flex justify-between px-6">
                   <h3 className="text-xl font-black uppercase tracking-widest text-gray-400">Manage Staff</h3>
                   <button onClick={() => setTeam([...team, { id: Date.now().toString(), name: {ka: 'ახალი', en: 'New'}, role: {ka: 'ექიმი', en: 'Doctor'}, image: '' }])} className="px-8 py-3 bg-black text-white rounded-full font-black text-[10px] uppercase tracking-widest hover:bg-[#005a5a] transition-all">+ Add Doctor</button>
                </div>
                <div className="grid md:grid-cols-2 gap-10">
                  {team.map((m, idx) => (
                    <div key={m.id} className="bg-white p-10 rounded-[3.5rem] border border-gray-100 shadow-sm relative group">
                      <button onClick={() => setTeam(team.filter(x => x.id !== m.id))} className="absolute top-6 right-6 text-red-400 hover:text-red-600 opacity-0 group-hover:opacity-100 transition-all font-black text-[10px]">Delete</button>
                      <div className="w-24 h-24 rounded-3xl overflow-hidden mb-8 bg-gray-100">
                        {m.image ? <img src={m.image} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-gray-300">Img</div>}
                      </div>
                      <div className="space-y-4">
                         <div className="grid grid-cols-2 gap-4">
                            <input value={m.name.ka} onChange={e => { const nt = [...team]; nt[idx].name.ka = e.target.value; setTeam(nt); }} className="p-3 bg-gray-50 rounded-xl font-black text-xs" placeholder="Name KA" />
                            <input value={m.name.en} onChange={e => { const nt = [...team]; nt[idx].name.en = e.target.value; setTeam(nt); }} className="p-3 bg-gray-50 rounded-xl font-black text-xs" placeholder="Name EN" />
                         </div>
                         <div className="grid grid-cols-2 gap-4">
                            <input value={m.role.ka} onChange={e => { const nt = [...team]; nt[idx].role.ka = e.target.value; setTeam(nt); }} className="p-3 bg-gray-50 rounded-xl font-bold text-[10px] uppercase text-teal-600" placeholder="Role KA" />
                            <input value={m.role.en} onChange={e => { const nt = [...team]; nt[idx].role.en = e.target.value; setTeam(nt); }} className="p-3 bg-gray-50 rounded-xl font-bold text-[10px] uppercase text-teal-600" placeholder="Role EN" />
                         </div>
                         <input value={m.image} onChange={e => { const nt = [...team]; nt[idx].image = e.target.value; setTeam(nt); }} className="w-full p-3 bg-gray-50 rounded-xl font-mono text-[8px] text-gray-400" placeholder="Image URL" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'pricing' && (
              <div className="space-y-16">
                {siteData.ka.pricePage.categories.map((cat: any, cIdx: number) => (
                  <div key={cIdx} className="bg-white p-12 rounded-[4rem] border border-gray-100 shadow-sm space-y-8">
                     <div className="grid grid-cols-2 gap-8">
                        <input value={cat.name} onChange={e => { const ns = {...siteData}; ns.ka.pricePage.categories[cIdx].name = e.target.value; setSiteData(ns); }} className="p-5 bg-teal-50 rounded-2xl font-black text-teal-600 uppercase tracking-widest text-xs" />
                        <input value={siteData.en.pricePage.categories[cIdx].name} onChange={e => { const ns = {...siteData}; ns.en.pricePage.categories[cIdx].name = e.target.value; setSiteData(ns); }} className="p-5 bg-orange-50 rounded-2xl font-black text-orange-600 uppercase tracking-widest text-xs" />
                     </div>
                     <div className="space-y-3">
                        {cat.items.map((item: any, iIdx: number) => (
                          <div key={iIdx} className="grid grid-cols-3 gap-4 pb-3 border-b border-gray-50">
                             <input value={item.n} onChange={e => { const ns = JSON.parse(JSON.stringify(siteData)); ns.ka.pricePage.categories[cIdx].items[iIdx].n = e.target.value; setSiteData(ns); }} className="p-3 bg-gray-50 rounded-xl font-bold text-xs" placeholder="Service KA" />
                             <input value={siteData.en.pricePage.categories[cIdx].items[iIdx].n} onChange={e => { const ns = JSON.parse(JSON.stringify(siteData)); ns.en.pricePage.categories[cIdx].items[iIdx].n = e.target.value; setSiteData(ns); }} className="p-3 bg-gray-50 rounded-xl font-bold text-xs" placeholder="Service EN" />
                             <input value={item.p} onChange={e => { const ns = JSON.parse(JSON.stringify(siteData)); ns.ka.pricePage.categories[cIdx].items[iIdx].p = e.target.value; setSiteData(ns); }} className="p-3 bg-teal-100 rounded-xl font-black text-xs text-center text-teal-900" placeholder="Price" />
                          </div>
                        ))}
                        <button onClick={() => {
                          const ns = JSON.parse(JSON.stringify(siteData));
                          ns.ka.pricePage.categories[cIdx].items.push({n: 'ახალი', p: '0₾'});
                          ns.en.pricePage.categories[cIdx].items.push({n: 'New', p: '0₾'});
                          setSiteData(ns);
                        }} className="text-[10px] font-black uppercase text-gray-300 hover:text-teal-600 py-4">+ Add row</button>
                     </div>
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'leads' && (
              <div className="bg-white rounded-[4rem] border border-gray-100 shadow-2xl overflow-hidden">
                <table className="w-full text-left">
                  <thead>
                    <tr className="bg-gray-50 border-b border-gray-100">
                      <th className="p-10 text-[10px] font-black uppercase text-gray-400 tracking-widest">Patient</th>
                      <th className="p-10 text-[10px] font-black uppercase text-gray-400 tracking-widest">Case</th>
                      <th className="p-10 text-[10px] font-black uppercase text-gray-400 tracking-widest text-center">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {leads.length === 0 ? (
                      <tr><td colSpan={3} className="p-32 text-center text-gray-300 font-black uppercase text-xs tracking-widest">Inbox Empty</td></tr>
                    ) : leads.map(l => (
                      <tr key={l.id} className="hover:bg-teal-50/20 transition-all">
                        <td className="p-10">
                           <p className="text-xl font-black text-gray-900">{l.name}</p>
                           <p className="text-sm font-bold text-teal-600 mt-1">{l.phone}</p>
                           <p className="text-[10px] font-bold text-gray-300 mt-2 uppercase tracking-widest">{l.date}</p>
                        </td>
                        <td className="p-10">
                           <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Doctor: {l.doctor}</p>
                           <p className="text-sm font-medium text-gray-600 leading-relaxed italic">"{l.concern}"</p>
                        </td>
                        <td className="p-10 text-center">
                           <button onClick={() => API.deleteLead(l.id).then(() => setLeads(leads.filter(x => x.id !== l.id)))} className="px-6 py-3 bg-red-50 text-red-500 rounded-full font-black text-[10px] uppercase tracking-widest hover:bg-red-500 hover:text-white transition-all">Destroy</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminPage;
