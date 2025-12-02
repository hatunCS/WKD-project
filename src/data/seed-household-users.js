import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from "path";
import User from '../models/schemas/user.js';
import Household from '../models/schemas/household.js';

dotenv.config({ path: path.resolve(process.cwd(), ".env") });

const MONGODB_URI = process.env.MONGODB_URI;
const DB_NAME = process.env.DB_NAME || "team-project-db";
const JUNYIIBLVC_USER_ID = '691cc3ed3c1f1e00a004b1f0';

const generateItalianName = () => {
    const firstNames = ['Mario', 'Luigi', 'Giovanni', 'Francesco', 'Marco', 'Antonio', 'Giuseppe', 'Roberto', 'Alessandro', 'Leonardo'];
    const lastNames = ['Rossi', 'Bianchi', 'Romano', 'Conti', 'Esposito', 'Ricci', 'Marino', 'Greco', 'Ferrari', 'Russo'];
    const randomFirstName = firstNames[Math.floor(Math.random() * firstNames.length)];
    const randomLastName = lastNames[Math.floor(Math.random() * lastNames.length)];
    return { firstName: randomFirstName, lastName: randomLastName };
};

const generateBrazilianName = () => {
    const firstNames = ['Carlos', 'Pedro', 'João', 'Lucas', 'Gabriel', 'Rafael', 'Fernando', 'Diego', 'Bruno', 'André'];
    const lastNames = ['Silva', 'Santos', 'Oliveira', 'Souza', 'Rodrigues', 'Ferreira', 'Alves', 'Pereira', 'Costa', 'Lima'];
    const randomFirstName = firstNames[Math.floor(Math.random() * firstNames.length)];
    const randomLastName = lastNames[Math.floor(Math.random() * lastNames.length)];
    return { firstName: randomFirstName, lastName: randomLastName };
};

const generateEmailFromName = (firstName, lastName, index, type) => {
    // Sanitize names to remove non-ASCII characters for email generation
    const sanitizeName = (name) => name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-zA-Z0-9]/g, "");

    const cleanFirstName = sanitizeName(firstName).toLowerCase();
    const cleanLastName = sanitizeName(lastName).toLowerCase();
    
    const domains = ['@example.com', '@testmail.com', '@mockuser.org', '@demo.net'];
    const domain = domains[Math.floor(Math.random() * domains.length)];
    
    // Random email format variations
    const formats = [
        `${cleanFirstName}.${cleanLastName}${index}${domain}`,
        `${cleanFirstName}${cleanLastName.charAt(0)}${index}${domain}`,
        `${cleanFirstName.charAt(0)}.${cleanLastName}${index}${domain}`,
        `${cleanFirstName}${index}${domain}`
    ];
    
    return formats[Math.floor(Math.random() * formats.length)];
};

const generateValidGoogleId = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
    let result = '';
    for (let i = 0; i < 20; i++) { // Generate a 20-character ID
        result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
};

const seedHouseholdUsers = async () => {
    try {
        await mongoose.connect(MONGODB_URI, {
            dbName: DB_NAME
        });
        console.log('✅ MongoDB Connected for seeding household users');

        // 1. Find JunyiiBlvc's User and Household
        const junyiiBlvc = await User.findById(JUNYIIBLVC_USER_ID);
        if (!junyiiBlvc) {
            console.log(`User with ID ${JUNYIIBLVC_USER_ID} (JunyiiBlvc) not found.`);
            return;
        }
        console.log(`Found JunyiiBlvc: ${junyiiBlvc.name}`);

        const household = await Household.findOne({ userIds: junyiiBlvc._id });
        if (!household) {
            console.log(`Household for JunyiiBlvc (ID: ${junyiiBlvc._id}) not found.`);
            return;
        }
        console.log(`Found household: ${household.householdName}`);

        // Ensure JunyiiBlvc is the only admin
        household.adminIds = [junyiiBlvc._id];

        // 2. Generate and Create 10 Italian Users
        const newUsers = [];
        
        console.log('\n=== Creating Italian Users ===');
        for (let i = 0; i < 10; i++) {
            const name = generateItalianName();
            const email = generateEmailFromName(name.firstName, name.lastName, i, 'italian');
            const fullName = `${name.firstName} ${name.lastName}`;
            const googleId = generateValidGoogleId(); // Assign a valid dummy googleId
            
            const newUser = new User({
                name: fullName,
                firstName: name.firstName,
                email: email,
                googleId: googleId,
                role: 'user',
                projectData: {
                    householdIds: [household._id],
                    taskIds: []
                }
            });
            await newUser.save();
            newUsers.push(newUser);
            console.log(`Created Italian user: ${fullName} (Google ID: ${googleId})`);
            console.log(`   📧 Email: ${email}`);
        }

        // 3. Generate and Create 10 Brazilian Users
        console.log('\n=== Creating Brazilian Users ===');
        for (let i = 0; i < 10; i++) {
            const name = generateBrazilianName();
            const email = generateEmailFromName(name.firstName, name.lastName, i, 'brazilian');
            const fullName = `${name.firstName} ${name.lastName}`;
            const googleId = generateValidGoogleId(); // Assign a valid dummy googleId
            
            const newUser = new User({
                name: fullName,
                firstName: name.firstName,
                email: email,
                googleId: googleId,
                role: 'user',
                projectData: {
                    householdIds: [household._id],
                    taskIds: []
                }
            });
            await newUser.save();
            newUsers.push(newUser);
            console.log(`Created Brazilian user: ${fullName} (Google ID: ${googleId})`);
            console.log(`   📧 Email: ${email}`);
        }

        // 4. Add new users to JunyiiBlvc's Household
        const newUserIds = newUsers.map(user => user._id);
        household.userIds = [...new Set([household.userIds, ...newUserIds].flat())];
        await household.save();
        console.log(`\n✅ Added ${newUsers.length} new users to household.`);
        
        console.log('\nSeeding household users complete!');
    } catch (error) {
        console.error('Error seeding household users:', error);
    } finally {
        await mongoose.disconnect();
        console.log('Disconnected from MongoDB.');
    }
};

seedHouseholdUsers();