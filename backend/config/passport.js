import passport from 'passport';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
// GitHub OAuth removed - only using Google
import User from '../models/User.js';

export default function(passport) {
    // helper to ensure unique username (append numeric suffix when needed)
    async function ensureUniqueUsername(desired) {
        let username = desired.replace(/\s+/g, ''); // remove spaces
        if (!username) username = 'user' + Math.floor(Math.random() * 10000);
        let exists = await User.findOne({ username });
        let suffix = 1;
        while (exists) {
            const attempt = `${username}${suffix}`;
            exists = await User.findOne({ username: attempt });
            if (!exists) {
                username = attempt;
                break;
            }
            suffix += 1;
            // safety: avoid infinite loop
            if (suffix > 1000) {
                username = `${username}${Date.now()}`;
                break;
            }
        }
        return username;
    }
    // Google OAuth Strategy (register only when configured)
    if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
        const callbackUrl = process.env.GOOGLE_CALLBACK_URL || 'http://localhost:5001/api/auth/google/callback';
        passport.use(new GoogleStrategy({
            clientID: process.env.GOOGLE_CLIENT_ID,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET,
            callbackURL: callbackUrl
        },
        async (accessToken, refreshToken, profile, done) => {
        try {
            let user = await User.findOne({ googleId: profile.id });
            if (user) {
                return done(null, user);
            }
            
            // If user with same email exists, link accounts
            user = await User.findOne({ email: profile.emails[0].value });
            if (user) {
                user.googleId = profile.id;
                await user.save();
                return done(null, user);
            }
            
            // Create new user - ensure username is set BEFORE creating
            const desiredUsername = profile.displayName || profile.emails[0].value.split('@')[0] || 'user';
            const uniqueUsername = await ensureUniqueUsername(desiredUsername);
            
            const newUser = {
                googleId: profile.id,
                username: uniqueUsername, // Now guaranteed to have a unique username
                email: profile.emails[0].value,
                password: Math.random().toString(36).slice(-8) + Math.random().toString(36).slice(-8) // Random password
            };

            try {
                user = await User.create(newUser);
                return done(null, user);
            } catch (createErr) {
                console.error('Error creating user in GoogleStrategy:', createErr);
                // Handle race condition - user might have been created between checks
                if (createErr && createErr.code === 11000) {
                    user = await User.findOne({ email: newUser.email });
                    if (user) {
                        return done(null, user);
                    }
                }
                return done(createErr, null);
            }
        } catch (err) {
            console.error('GoogleStrategy error:', err);
            return done(err, null);
        }
        }));
    } else {
        console.warn('Google OAuth not configured: GOOGLE_CLIENT_ID or GOOGLE_CLIENT_SECRET missing. Skipping GoogleStrategy.');
    }

    // GitHub OAuth removed - only using Google authentication

    passport.serializeUser((user, done) => {
        done(null, user.id);
    });

    passport.deserializeUser(async (id, done) => {
        try {
            const user = await User.findById(id);
            done(null, user);
        } catch (err) {
            done(err, null);
        }
    });
}