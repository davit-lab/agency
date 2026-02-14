
-- Smile Agency Comprehensive Database (PostgreSQL / Supabase Version)
-- Optimized for total content synchronization

-- 1. General Site Content (CMS)
CREATE TABLE IF NOT EXISTS site_content (
    id INT PRIMARY KEY,
    ka_data JSONB DEFAULT '{}'::jsonb,
    en_data JSONB DEFAULT '{}'::jsonb,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. Medical Team Management
CREATE TABLE IF NOT EXISTS team_members (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name_ka TEXT NOT NULL,
    name_en TEXT NOT NULL,
    role_ka TEXT NOT NULL,
    role_en TEXT NOT NULL,
    image_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. Appointments & Leads
CREATE TABLE IF NOT EXISTS leads (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    phone TEXT NOT NULL,
    email TEXT,
    doctor TEXT,
    concern TEXT,
    message TEXT,
    date TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Initial Content Seeding
INSERT INTO site_content (id, ka_data, en_data) 
VALUES (1, '{}', '{}') 
ON CONFLICT (id) DO NOTHING;
