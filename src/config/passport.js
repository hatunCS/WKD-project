import passport from "passport";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";
import dotenv from "dotenv";
import path from "path";
import User from "../models/schemas/user.js"; // ✅ added

dotenv.config({ path: path.resolve(process.cwd(), "../.env") });

passport.use(
    new GoogleStrategy(
        {
            clientID: process.env.GOOGLE_CLIENT_ID,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET,
            callbackURL: `${process.env.BASE_URL}/auth/google/callback`,
        },
        async (accessToken, refreshToken, profile, done) => {
            console.log("Attempting to authenticate user via Google...");
            try {
                if (!profile || !profile.id) {
                    console.error("❌ Missing Google profile ID.");
                    return done(new Error("Invalid Google profile"), null);
                }

                const googleId = profile.id; // <-- define BEFORE using it
                const email = profile.emails?.[0]?.value;
                const name = profile.displayName || "Google User";
                const firstName = profile.name?.givenName || "";
                const lastName = profile.name?.familyName || "";
                const picture = profile.photos?.[0]?.value || "";

                let user = await User.findOne({ googleId });

                if (!user) {
                    console.log("🆕 Creating new user in DB for:", email);
                    user = new User({
                        googleId,
                        email,
                        name,
                        firstName,
                        lastName,
                        picture,
                        createdAt: new Date(),
                    });
                    await user.save();
                } else {
                    console.log("✅ Existing user found:", email);
                    // Check if the user is banned
                    if (user.isBanned) {
                        console.log(`❌ Banned user login attempt: ${email}`);
                        return done(null, false, { message: 'This account has been banned.' });
                    }
                    await user.updateLastLogin(); // Update login stats
                }

                return done(null, user);
            } catch (error) {
                console.error("❌ Google authentication error:", error);
                return done(error, null);
            }
        }
    )
);

passport.serializeUser((user, done) => {
    console.log("Serializing user to session:", user.email);
    done(null, user.id);
});

passport.deserializeUser(async (id, done) => {
    console.log("Deserializing user from session ID:", id);
    try {
        const user = await User.findById(id);
        done(null, user);
    } catch (error) {
        done(error, null);
    }
});

export default passport;
