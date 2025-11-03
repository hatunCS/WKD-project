import { tasks as dummyTasks } from '../data/tasks.js';
import { households as dummyHouseholds } from '../data/households.js';
import { users as dummyUsers } from '../data/users.js';

const USE_DUMMY = process.env.USE_DUMMY_DATA === 'true';

export async function getHouseholdWithTasksAndMembers(householdId) {
    if (USE_DUMMY) {
        const household = dummyHouseholds.find(h => h.householdId === householdId);
        if (!household) return null;
        
        const tasks = dummyTasks.filter(task => task.householdId === householdId);
        
        const members = household.userIds.map(userId => {
            const user = dummyUsers.find(u => u._id === userId);
            if (!user) return null;
            return {
                userId: user._id,
                name: user.name,
                firstName: user.firstName,
                lastName: user.lastName,
                email: user.email,
                picture: user.picture,
                role: household.adminIds.includes(userId) ? 'admin' : 'resident'
            };
        }).filter(member => member !== null);
        
        return { household, tasks, members };
    } else {
        const Household = (await import('../models/schemas/household.js')).default;
        const Task = (await import('../models/schemas/task.js')).default;
        
        const household = await Household.findOne({ householdId })
            .populate('userIds', 'name email picture firstName lastName')
            .populate('adminIds', '_id');
        
        if (!household) return null;
        
        const tasks = await Task.find({ householdId });
        
        const members = household.userIds.map(user => {
            const isAdmin = household.adminIds.some(admin => admin._id.equals(user._id));
            return {
                userId: user._id,
                name: user.name,
                firstName: user.firstName,
                lastName: user.lastName,
                email: user.email,
                picture: user.picture,
                role: isAdmin ? 'admin' : 'resident'
            };
        });
        
        return { household, tasks, members };
    }
}