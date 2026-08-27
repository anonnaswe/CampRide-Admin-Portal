-- Enable Row Level Security (RLS)
-- 1. Profiles (Passengers & Drivers details)
CREATE TABLE profiles (
    id UUID REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    role TEXT CHECK (role IN ('admin', 'passenger', 'driver')) NOT NULL DEFAULT 'passenger',
    status TEXT CHECK (status IN ('active', 'blocked', 'pending')) NOT NULL DEFAULT 'active',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 2. Driver KYC Documents
CREATE TABLE driver_kyc (
    id BIGSERIAL PRIMARY KEY,
    driver_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
    document_url TEXT NOT NULL,
    status TEXT CHECK (status IN ('pending', 'approved', 'rejected')) DEFAULT 'pending',
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW())
);

-- 3. Rides Table
CREATE TABLE rides (
    id BIGSERIAL PRIMARY KEY,
    passenger_id UUID REFERENCES profiles(id),
    driver_id UUID REFERENCES profiles(id),
    pickup_location TEXT NOT NULL,
    drop_location TEXT NOT NULL,
    status TEXT CHECK (status IN ('requested', 'active', 'completed', 'cancelled')) DEFAULT 'requested',
    fare NUMERIC(10,2) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW())
);

-- 4. Complaints Table
CREATE TABLE complaints (
    id BIGSERIAL PRIMARY KEY,
    user_id UUID REFERENCES profiles(id),
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    status TEXT CHECK (status IN ('pending', 'resolved')) DEFAULT 'pending',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW())
);