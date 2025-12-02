import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from "path";
import User from '../models/schemas/user.js';
import Household from '../models/schemas/household.js';
import Task from '../models/schemas/task.js'; // Import the Task model

dotenv.config({ path: path.resolve(process.cwd(), ".env") });

const MONGODB_URI = process.env.MONGODB_URI;
const DB_NAME = process.env.DB_NAME || "team-project-db";
const JUNYIIBLVC_USER_ID = '691cc3ed3c1f1e00a004b1f0';

const generateRandomTaskTitle = () => {
    const titles = [
        'Clean the kitchen', 'Do the laundry', 'Mow the lawn', 'Take out the trash',
        'Wash the car', 'Grocery shopping', 'Walk the dog', 'Dust the shelves',
        'Vacuum the living room', 'Water the plants', 'Pay bills', 'Organize pantry'
    ];
    return titles[Math.floor(Math.random() * titles.length)];
};

const generateRandomDescription = () => {
    const descriptions = [
        'Make sure all dishes are clean and put away.', 'Separate whites and colors, use cold water.',
        'Trim the grass, edge the sidewalks.', 'Don\'t forget recycling and compost.',
        'Inside and out, use eco-friendly soap.', 'Get milk, bread, eggs, and cheese.',
        'Long walk, bring bags for waste.', 'All wooden and glass surfaces.',
        'Under the sofa and behind the curtains.', 'Check soil moisture first.',
        'Electricity, internet, and rent.', 'Group similar items, check expiration dates.'
    ];
    return descriptions[Math.floor(Math.random() * descriptions.length)];
};

const getRandomPriority = () => Math.floor(Math.random() * 4); // 0 (Undefined) to 3 (High)
const getRandomStatus = () => Math.floor(Math.random() * 4) + 1; // 1 (To Do) to 4 (Complete)

const getRandomDueDate = () => {
    const today = new Date();
    const randomDays = Math.floor(Math.random() * 30) - 10; // -10 to +19 days from now
    today.setDate(today.getDate() + randomDays);
    return today;
};

const seedHouseholdTasks = async () => {
    try {
        await mongoose.connect(MONGODB_URI, {
            dbName: DB_NAME
        });
        console.log('✅ MongoDB Connected for seeding household tasks');

        // 1. Find JunyiiBlvc's Household and its members
        const junyiiBlvc = await User.findById(JUNYIIBLVC_USER_ID);
        if (!junyiiBlvc) {
            console.log(`User with ID ${JUNYIIBLVC_USER_ID} (JunyiiBlvc) not found.`);
            return;
        }

        const household = await Household.findOne({ userIds: junyiiBlvc._id });
        if (!household) {
            console.log(`Household for JunyiiBlvc (ID: ${junyiiBlvc._id}) not found.`);
            return;
        }
        console.log(`Found household: ${household.householdName} with ${household.userIds.length} members.`);

        const householdMembers = await User.find({ '_id': { $in: household.userIds } });
        if (householdMembers.length === 0) {
            console.log('No members found in the household. Cannot assign tasks.');
            return;
        }

        // 2. Create 20 Random Tasks for the Household
        const createdTasks = [];
        for (let i = 0; i < 20; i++) {
            const randomMember = householdMembers[Math.floor(Math.random() * householdMembers.length)];
            const assignedTo = randomMember ? randomMember._id : null; // Assign randomly or unassigned

            const newTask = new Task({
                taskId: `task-${Date.now()}-${i}-${Math.random().toString(36).substr(2, 5)}`,
                title: generateRandomTaskTitle(),
                description: generateRandomDescription(),
                priority: getRandomPriority(),
                status: getRandomStatus(),
                dueDate: getRandomDueDate(),
                createdBy: junyiiBlvc._id, // JunyiiBlvc creates all seeded tasks
                assignedTo: assignedTo,
                householdId: household._id
            });
            await newTask.save();
            createdTasks.push(newTask);
            console.log(`Created task: "${newTask.title}" (Assigned to: ${randomMember ? randomMember.name : 'Unassigned'})`);

            // Add task to assigned user's projectData.taskIds
            if (randomMember) {
                randomMember.projectData.taskIds.push(newTask._id);
                await randomMember.save();
            }
            
            // Add task to household's taskIds
            household.taskIds.push(newTask._id);
        }
        await household.save(); // Save household with all new task IDs

        console.log(`\n✅ Created and added ${createdTasks.length} tasks to household.`);
        console.log('Seeding household tasks complete!');
    } catch (error) {
        console.error('Error seeding household tasks:', error);
    } finally {
        await mongoose.disconnect();
        console.log('Disconnected from MongoDB.');
    }
};

seedHouseholdTasks();
