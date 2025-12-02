// TEMPORARY FILE - DELETE BEFORE COMMIT
// Quick script to seed test tasks for CSS testing
import mongoose from 'mongoose';
import Task from './models/schemas/task.js';
import dotenv from 'dotenv';

dotenv.config({ path: '../.env' });
dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI;

async function seedTestTasks() {
    try {
        await mongoose.connect(MONGODB_URI);
        console.log('Connected to MongoDB');

        // Clear existing test tasks
        await Task.deleteMany({ title: { $regex: /^TEST TASK/ } });
        console.log('Cleared old test tasks');

        // Create test tasks with different priorities
        const testTasks = [
            {
                taskId: 'TEST-001',
                title: 'TEST TASK - Undefined Priority',
                description: 'This is a test task with undefined priority (solid purple bar)',
                priority: 0,
                status: 1,
                assignedTo: null,
                householdId: null,
                dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days from now
            },
            {
                taskId: 'TEST-002',
                title: 'TEST TASK - Low Priority',
                description: 'This is a test task with LOW priority (dotted pattern bar)',
                priority: 1,
                status: 1,
                assignedTo: null,
                householdId: null,
                dueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000) // 3 days from now
            },
            {
                taskId: 'TEST-003',
                title: 'TEST TASK - Medium Priority',
                description: 'This is a test task with MEDIUM priority (diagonal stripes bar)',
                priority: 2,
                status: 2,
                assignedTo: null,
                householdId: null,
                dueDate: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000) // 1 day from now
            },
            {
                taskId: 'TEST-004',
                title: 'TEST TASK - High Priority',
                description: 'This is a test task with HIGH priority (solid burgundy bar)',
                priority: 3,
                status: 3,
                assignedTo: null,
                householdId: null,
                dueDate: new Date() // Today (overdue)
            },
            {
                taskId: 'TEST-005',
                title: 'TEST TASK - Completed High Priority',
                description: 'This is a completed high priority task',
                priority: 3,
                status: 4,
                assignedTo: null,
                householdId: null,
                dueDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000) // 2 days ago
            }
        ];

        await Task.insertMany(testTasks);
        console.log('✅ Successfully created 5 test tasks!');
        console.log('You can now view them at http://localhost:3000/personal-taskboard');

        await mongoose.connection.close();
        console.log('Disconnected from MongoDB');
    } catch (error) {
        console.error('Error seeding tasks:', error);
        process.exit(1);
    }
}

seedTestTasks();
