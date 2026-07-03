-- Create QQCatalyst tokens table for managing access tokens
CREATE TABLE IF NOT EXISTS qqcatalyst_tokens (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    token_name VARCHAR(255) NOT NULL,
    access_token TEXT NOT NULL,
    refresh_token TEXT,
    token_type VARCHAR(50) DEFAULT 'bearer',
    expires_in INTEGER,
    expires_at TIMESTAMP WITH TIME ZONE,
    client_id VARCHAR(255),
    client_secret VARCHAR(255),
    username VARCHAR(255),
    password VARCHAR(255),
    grant_type VARCHAR(50) DEFAULT 'password_credentials',
    scope TEXT,
    access_token_url VARCHAR(500) DEFAULT 'https://login.qqcatalyst.com/oauth/token',
    client_authentication VARCHAR(50) DEFAULT 'header',
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_by UUID REFERENCES auth.users(id),
    metadata JSONB DEFAULT '{}'::jsonb
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_qqcatalyst_tokens_active ON qqcatalyst_tokens(is_active);
CREATE INDEX IF NOT EXISTS idx_qqcatalyst_tokens_expires_at ON qqcatalyst_tokens(expires_at);
CREATE INDEX IF NOT EXISTS idx_qqcatalyst_tokens_created_by ON qqcatalyst_tokens(created_by);

-- Enable RLS

-- Create RLS policies




-- Do not seed token rows in source-controlled migrations. Provision QQCatalyst
-- credentials through environment variables or an admin-only secret store.
