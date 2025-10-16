const { createClient } = require('@supabase/supabase-js');
const jwt = require('jsonwebtoken');

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const jwtSecret = process.env.JWT_SECRET;

const supabase = createClient(supabaseUrl, supabaseServiceKey);

class AuthService {
    async signup(userData) {
        try {
            const { name, email, password, role } = userData;

            // Create user in Supabase Auth
            const { data: authData, error: authError } = await supabase.auth.signUp({
                email,
                password,
                options: {
                    data: {
                        full_name: name,
                        role: role
                    }
                }
            });

            if (authError) {
                throw new Error(authError.message);
            }

            // Insert user profile into users table
            const { error: profileError } = await supabase
                .from('users')
                .insert({
                    id: authData.user.id,
                    email,
                    full_name: name,
                    role
                });

            if (profileError) {
                throw new Error(profileError.message);
            }

            return {
                success: true,
                user: {
                    id: authData.user.id,
                    email: authData.user.email,
                    name: name,
                    role: role
                }
            };
        } catch (error) {
            throw new Error(`Signup failed: ${error.message}`);
        }
    }

    async login(credentials) {
        try {
            const { email, password } = credentials;

            // Sign in with Supabase Auth
            const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
                email,
                password
            });

            if (authError) {
                throw new Error(authError.message);
            }

            // Get user profile
            const { data: userProfile, error: profileError } = await supabase
                .from('users')
                .select('*')
                .eq('id', authData.user.id)
                .single();

            if (profileError) {
                throw new Error(profileError.message);
            }

            // Generate JWT token
            const token = jwt.sign(
                {
                    id: userProfile.id,
                    email: userProfile.email,
                    role: userProfile.role
                },
                jwtSecret,
                { expiresIn: '24h' }
            );

            return {
                success: true,
                user: userProfile,
                token
            };
        } catch (error) {
            throw new Error(`Login failed: ${error.message}`);
        }
    }

    async verifyToken(token) {
        try {
            const decoded = jwt.verify(token, jwtSecret);

            // Get fresh user data
            const { data: userProfile, error } = await supabase
                .from('users')
                .select('*')
                .eq('id', decoded.id)
                .single();

            if (error) {
                throw new Error(error.message);
            }

            return {
                success: true,
                user: userProfile
            };
        } catch (error) {
            throw new Error(`Token verification failed: ${error.message}`);
        }
    }
}

module.exports = AuthService;
