
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

// Supabase-ის ავთენტიფიკაციის მონაცემები
const SUPABASE_URL = 'https://zgvdmiabgbutfcsaqysc.supabase.co';
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpndmRtaWFiZ2J1dGZjc2FxeXNjIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzEwNjAzNjEsImV4cCI6MjA4NjYzNjM2MX0.G9_dWZX6G91-nDExAS3aot1Jceio3SIYWD7XBjpUc-A';

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

export const API = {
  /**
   * წამოიღებს საიტის მთავარ კონტენტს (ტექსტებს)
   */
  async getContent(defaults: any) {
    try {
      const { data, error } = await supabase
        .from('site_content')
        .select('*')
        .eq('id', 1)
        .single();
      
      if (error || !data) throw error;
      
      // ვაერთიანებთ ლოკალურ დეფოლტებს ბაზიდან წამოღებულ მონაცემებთან
      return {
        ka: { ...defaults.ka, ...data.ka_data },
        en: { ...defaults.en, ...data.en_data }
      };
    } catch (e) {
      console.warn("Supabase connection fallback to defaults", e);
      return defaults;
    }
  },

  /**
   * ანახლებს საიტის კონტენტს (CMS)
   */
  async updateContent(data: any) {
    try {
      const { error } = await supabase
        .from('site_content')
        .update({
          ka_data: data.ka,
          en_data: data.en,
          updated_at: new Date().toISOString()
        })
        .eq('id', 1);
      
      if (error) throw error;
      return { ok: true };
    } catch (e) {
      console.error("Update error:", e);
      return { ok: false };
    }
  },

  /**
   * წამოიღებს გუნდის წევრებს
   */
  async getTeam(defaults: any[]) {
    try {
      const { data, error } = await supabase
        .from('team_members')
        .select('*')
        .order('created_at', { ascending: true });
      
      if (error) throw error;
      if (data && data.length > 0) {
        return data.map(m => ({
          id: m.id,
          name: { ka: m.name_ka, en: m.name_en },
          role: { ka: m.role_ka, en: m.role_en },
          image: m.image_url
        }));
      }
    } catch (e) {
      console.error("Team fetch error:", e);
    }
    return defaults;
  },

  /**
   * სინქრონიზაციას უკეთებს გუნდის მონაცემებს (შლის ძველს და წერს ახალს)
   */
  async updateTeam(teamData: any[]) {
    try {
      // ვშლით არსებულებს სრული სინქრონიზაციისთვის
      await supabase.from('team_members').delete().neq('name_ka', 'KEEP_STABLE_IDS_IF_NEEDED');
      
      const toInsert = teamData.map(m => ({
        name_ka: m.name.ka,
        name_en: m.name.en,
        role_ka: m.role.ka,
        role_en: m.role.en,
        image_url: m.image
      }));
      
      const { error } = await supabase.from('team_members').insert(toInsert);
      if (error) throw error;
      return { ok: true };
    } catch (e) {
      console.error("Team sync error:", e);
      return { ok: false };
    }
  },

  /**
   * წამოიღებს ჯავშნებს (Leads)
   */
  async getLeads() {
    try {
      const { data, error } = await supabase
        .from('leads')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      return data;
    } catch (e) {
      console.error("Leads fetch error:", e);
    }
    return [];
  },

  /**
   * ქმნის ახალ ჯავშანს (პაციენტის მხრიდან)
   */
  async createLead(lead: any) {
    try {
      const { error } = await supabase.from('leads').insert([{
        name: lead.name,
        phone: lead.phone,
        email: lead.email || '',
        doctor: lead.doctor,
        concern: lead.concern,
        message: lead.message || '',
        date: lead.date
      }]);
      if (error) throw error;
      return { ok: true };
    } catch (e) {
      console.error("Lead creation error:", e);
      return { ok: false };
    }
  },

  /**
   * შლის ჯავშანს (ადმინის მხრიდან)
   */
  async deleteLead(id: string | number) {
    try {
      const { error } = await supabase.from('leads').delete().eq('id', id);
      if (error) throw error;
      return { ok: true };
    } catch (e) {
      return { ok: false };
    }
  }
};
