-- Farm Connect Database Schema for Supabase

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users table (extends Supabase auth.users)
-- Note: In Supabase, auth.users is in the auth schema, not public
-- We'll use this table to store additional user profile information
CREATE TABLE public.users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    auth_user_id UUID UNIQUE, -- References auth.users(id) but without constraint due to schema limitations
    email TEXT UNIQUE NOT NULL,
    full_name TEXT NOT NULL,
    role TEXT CHECK (role IN ('farmer', 'manager', 'vet', 'accountant')) NOT NULL,
    phone TEXT,
    location TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Animals table
CREATE TABLE public.animals (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    owner_id UUID NOT NULL, -- References public.users(id)
    name TEXT NOT NULL,
    species TEXT NOT NULL,
    breed TEXT,
    birth_date DATE,
    weight DECIMAL(5,2),
    gender TEXT CHECK (gender IN ('male', 'female')),
    status TEXT CHECK (status IN ('healthy', 'sick', 'under_treatment', 'sold', 'deceased')) DEFAULT 'healthy',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Calves table (linked to parent animal)
CREATE TABLE public.calves (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    parent_animal_id UUID REFERENCES public.animals(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    birth_date DATE NOT NULL,
    weight DECIMAL(5,2),
    gender TEXT CHECK (gender IN ('male', 'female')),
    status TEXT CHECK (status IN ('healthy', 'sick', 'weaned', 'sold')) DEFAULT 'healthy',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Animal health records
CREATE TABLE public.animal_health_records (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    animal_id UUID REFERENCES public.animals(id) ON DELETE CASCADE,
    vet_id UUID, -- References public.users(id) for vet who treated the animal
    diagnosis TEXT NOT NULL,
    treatment TEXT,
    medication TEXT,
    cost DECIMAL(8,2),
    visit_date DATE NOT NULL DEFAULT CURRENT_DATE,
    next_checkup DATE,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Crops table
CREATE TABLE public.crops (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    owner_id UUID NOT NULL, -- References public.users(id)
    name TEXT NOT NULL,
    type TEXT NOT NULL,
    variety TEXT,
    planting_date DATE NOT NULL,
    expected_harvest_date DATE,
    actual_harvest_date DATE,
    area_hectares DECIMAL(6,2),
    status TEXT CHECK (status IN ('planted', 'growing', 'ready', 'harvested', 'failed')) DEFAULT 'planted',
    yield_quantity DECIMAL(8,2),
    yield_unit TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Crop health records
CREATE TABLE public.crop_health_records (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    crop_id UUID REFERENCES public.crops(id) ON DELETE CASCADE,
    issue TEXT NOT NULL,
    treatment TEXT,
    pesticide_used TEXT,
    cost DECIMAL(8,2),
    treatment_date DATE NOT NULL DEFAULT CURRENT_DATE,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Vets table (for veterinarian directory)
CREATE TABLE public.vets (
    id UUID REFERENCES public.users(id) ON DELETE CASCADE PRIMARY KEY,
    specialty TEXT,
    license_number TEXT,
    years_experience INTEGER,
    latitude DECIMAL(10,8),
    longitude DECIMAL(11,8),
    address TEXT,
    available_24_7 BOOLEAN DEFAULT FALSE,
    rating DECIMAL(2,1) CHECK (rating >= 1 AND rating <= 5),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Customers table
CREATE TABLE public.customers (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    owner_id UUID NOT NULL, -- References public.users(id)
    name TEXT NOT NULL,
    email TEXT,
    phone TEXT,
    address TEXT,
    debt_balance DECIMAL(10,2) DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Sales table
CREATE TABLE public.sales (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    owner_id UUID NOT NULL, -- References public.users(id)
    customer_id UUID REFERENCES public.customers(id),
    product_type TEXT NOT NULL, -- 'animal', 'crop', 'milk', 'meat', etc.
    product_id UUID, -- Reference to animals or crops table
    quantity DECIMAL(8,2),
    unit_price DECIMAL(8,2) NOT NULL,
    total_amount DECIMAL(10,2) NOT NULL,
    sale_date DATE NOT NULL DEFAULT CURRENT_DATE,
    payment_status TEXT CHECK (payment_status IN ('paid', 'pending', 'overdue')) DEFAULT 'pending',
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Expenses table
CREATE TABLE public.expenses (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    owner_id UUID NOT NULL, -- References public.users(id)
    category TEXT NOT NULL, -- 'feed', 'veterinary', 'equipment', 'labor', 'fuel', etc.
    description TEXT NOT NULL,
    amount DECIMAL(10,2) NOT NULL,
    expense_date DATE NOT NULL DEFAULT CURRENT_DATE,
    vendor TEXT,
    receipt_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Audit logs for traceability
CREATE TABLE public.audit_logs (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    table_name TEXT NOT NULL,
    record_id UUID NOT NULL,
    action TEXT NOT NULL, -- 'INSERT', 'UPDATE', 'DELETE'
    old_values JSONB,
    new_values JSONB,
    user_id UUID, -- References public.users(id)
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX idx_animals_owner_id ON public.animals(owner_id);
CREATE INDEX idx_animals_species ON public.animals(species);
CREATE INDEX idx_calves_parent_animal_id ON public.calves(parent_animal_id);
CREATE INDEX idx_animal_health_records_animal_id ON public.animal_health_records(animal_id);
CREATE INDEX idx_crops_owner_id ON public.crops(owner_id);
CREATE INDEX idx_crops_status ON public.crops(status);
CREATE INDEX idx_crop_health_records_crop_id ON public.crop_health_records(crop_id);
CREATE INDEX idx_vets_location ON public.vets(latitude, longitude);
CREATE INDEX idx_customers_owner_id ON public.customers(owner_id);
CREATE INDEX idx_sales_owner_id ON public.sales(owner_id);
CREATE INDEX idx_sales_sale_date ON public.sales(sale_date);
CREATE INDEX idx_expenses_owner_id ON public.expenses(owner_id);
CREATE INDEX idx_expenses_category ON public.expenses(category);
CREATE INDEX idx_expenses_expense_date ON public.expenses(expense_date);

-- Enable Row Level Security (RLS)
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.animals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.calves ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.animal_health_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.crops ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.crop_health_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sales ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.expenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- RLS Policies

-- Users can only see/edit their own profile
CREATE POLICY "Users can view own profile" ON public.users
    FOR SELECT USING (auth.uid()::text = auth_user_id::text);

CREATE POLICY "Users can update own profile" ON public.users
    FOR UPDATE USING (auth.uid()::text = auth_user_id::text);

CREATE POLICY "Users can insert own profile" ON public.users
    FOR INSERT WITH CHECK (auth.uid()::text = auth_user_id::text);

-- Farmers/Managers can manage their animals
CREATE POLICY "Farmers can view own animals" ON public.animals
    FOR SELECT USING (
        owner_id IN (
            SELECT id FROM public.users WHERE auth_user_id::text = auth.uid()::text
        )
    );

CREATE POLICY "Farmers can insert own animals" ON public.animals
    FOR INSERT WITH CHECK (
        owner_id IN (
            SELECT id FROM public.users WHERE auth_user_id::text = auth.uid()::text
        )
    );

CREATE POLICY "Farmers can update own animals" ON public.animals
    FOR UPDATE USING (
        owner_id IN (
            SELECT id FROM public.users WHERE auth_user_id::text = auth.uid()::text
        )
    );

CREATE POLICY "Farmers can delete own animals" ON public.animals
    FOR DELETE USING (
        owner_id IN (
            SELECT id FROM public.users WHERE auth_user_id::text = auth.uid()::text
        )
    );

-- Similar policies for calves, crops, customers, sales, expenses
CREATE POLICY "Farmers can manage calves" ON public.calves
    FOR ALL USING (
        parent_animal_id IN (
            SELECT id FROM public.animals WHERE owner_id IN (
                SELECT id FROM public.users WHERE auth_user_id::text = auth.uid()::text
            )
        )
    );

CREATE POLICY "Farmers can manage crops" ON public.crops
    FOR ALL USING (
        owner_id IN (
            SELECT id FROM public.users WHERE auth_user_id::text = auth.uid()::text
        )
    );

CREATE POLICY "Farmers can manage customers" ON public.customers
    FOR ALL USING (
        owner_id IN (
            SELECT id FROM public.users WHERE auth_user_id::text = auth.uid()::text
        )
    );

CREATE POLICY "Farmers can manage sales" ON public.sales
    FOR ALL USING (
        owner_id IN (
            SELECT id FROM public.users WHERE auth_user_id::text = auth.uid()::text
        )
    );

CREATE POLICY "Farmers can manage expenses" ON public.expenses
    FOR ALL USING (
        owner_id IN (
            SELECT id FROM public.users WHERE auth_user_id::text = auth.uid()::text
        )
    );

-- Vets can view animal health records and add treatments
CREATE POLICY "Vets can view health records" ON public.animal_health_records
    FOR SELECT USING (
        vet_id IN (
            SELECT id FROM public.users WHERE auth_user_id::text = auth.uid()::text AND role = 'vet'
        ) OR
        animal_id IN (
            SELECT id FROM public.animals WHERE owner_id IN (
                SELECT id FROM public.users WHERE auth_user_id::text = auth.uid()::text
            )
        )
    );

CREATE POLICY "Vets can insert health records" ON public.animal_health_records
    FOR INSERT WITH CHECK (
        vet_id IN (
            SELECT id FROM public.users WHERE auth_user_id::text = auth.uid()::text AND role = 'vet'
        )
    );

-- Everyone can view vets directory
CREATE POLICY "Anyone can view vets" ON public.vets
    FOR SELECT USING (true);

-- Create functions for automatic timestamp updates
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers for updated_at columns
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON public.users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_animals_updated_at BEFORE UPDATE ON public.animals
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_crops_updated_at BEFORE UPDATE ON public.crops
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_customers_updated_at BEFORE UPDATE ON public.customers
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_vets_updated_at BEFORE UPDATE ON public.vets
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Function to calculate distance between two GPS points (for vet location search)
CREATE OR REPLACE FUNCTION calculate_distance(lat1 DECIMAL, lon1 DECIMAL, lat2 DECIMAL, lon2 DECIMAL)
RETURNS DECIMAL AS $$
DECLARE
    dlat DECIMAL;
    dlon DECIMAL;
    a DECIMAL;
    c DECIMAL;
    earth_radius DECIMAL := 6371; -- Earth's radius in kilometers
BEGIN
    dlat := RADIANS(lat2 - lat1);
    dlon := RADIANS(lon2 - lon1);

    a := SIN(dlat/2) * SIN(dlat/2) + COS(RADIANS(lat1)) * COS(RADIANS(lat2)) * SIN(dlon/2) * SIN(dlon/2);
    c := 2 * ATAN2(SQRT(a), SQRT(1-a));

    RETURN earth_radius * c;
END;
$$ LANGUAGE plpgsql;

-- Function to handle new user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.users (auth_user_id, email, full_name, role)
    VALUES (NEW.id, NEW.email, COALESCE(NEW.raw_user_meta_data->>'full_name', ''), 'farmer');
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to automatically create user profile when auth user is created
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
