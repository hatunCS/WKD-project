import mongoose from 'mongoose';
import Household from '../models/schemas/household.js';
import Task from '../models/schemas/task.js';
import User from '../models/schemas/user.js';
import { tasks as dummyTasks } from '../data/tasks.js';
import { households as dummyHouseholds } from '../data/households.js';
import { Router } from 'express';
const router = Router();

// Toggle this to switch between dummy data and live database
const USE_DUMMY = process.env.USE_DUMMY_DATA === 'true';

// Helper function to get an appliance by its ID from a household
const getApplianceById = (household, applianceId) => {
    // Mongoose subdocuments have an .id() method for direct lookup
    return household.appliances.id(applianceId);
};

// Helper function to lock an appliance
const lockAppliance = async (householdId, applianceId, taskId, userId) => {
    if (USE_DUMMY) {
        const household = dummyHouseholds.find(h => h._id.toString() === householdId.toString());
        if (household && household.appliances) {
            const appliance = household.appliances.find(a => a._id.toString() === applianceId.toString());
            if (appliance) {
                appliance.lockedBy = { taskId: taskId.toString(), userId: userId.toString(), lockedAt: new Date() };
                appliance.status = 1; // Mark as in use
            }
        }
    } else {
        const household = await Household.findById(householdId);
        if (household) {
            const appliance = getApplianceById(household, applianceId);
            if (appliance) {
                appliance.lockedBy = { taskId, userId, lockedAt: new Date() };
                appliance.status = 1; // Mark as in use
                await household.save();
            }
        }
    }
};

// Helper function to unlock an appliance
const unlockAppliance = async (householdId, applianceId) => {
    if (USE_DUMMY) {
        const household = dummyHouseholds.find(h => h._id.toString() === householdId.toString());
        if (household && household.appliances) {
            const appliance = household.appliances.find(a => a._id.toString() === applianceId.toString());
            if (appliance) {
                appliance.lockedBy = {}; // Clear lockedBy
                appliance.status = 0; // Mark as available
            }
        }
    } else {
        const household = await Household.findById(householdId);
        if (household) {
            const appliance = getApplianceById(household, applianceId);
            if (appliance) {
                appliance.lockedBy = {}; // Clear lockedBy
                appliance.status = 0; // Mark as available
                await household.save();
            }
        }
    }
};


// GET a single task by ID
router.get('/:id', async (req, res) => {
    try {
        // Find task by ID
        let task; 
        
        if (USE_DUMMY) {
            task = dummyTasks.find(t => t._id.toString() === req.params.id); // Use _id for consistency
        } else { 
            task = await Task.findById(req.params.id);
        }
        
        // If task not found, return 404
        if (!task) {
            return res.status(404).json({
                success: false,
                message: 'Task not found'
            });
        }
        
        // Return the task data
        res.json({
            success: true,
            task: task
        });
        
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching task',
            error: error.message
        });
    }
});

// POST create new task
router.post('/', async (req, res) => {
    try {
        console.log('--- CREATE TASK ---');
        console.log('Request Body:', req.body);
        
        let newTask;
        let household;

        if (USE_DUMMY) {
            const taskId = `task-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
            newTask = {
                _id: new mongoose.Types.ObjectId(), // Generate new ObjectId for dummy task
                taskId: taskId,
                title: req.body.title,
                status: req.body.status || 1,
                assignedTo: req.body.assignedTo || null,
                createdBy: req.body.createdBy,
                householdId: req.body.householdId || null,
                priority: req.body.priority || 0,
                dueDate: req.body.dueDate || null,
                description: req.body.description || '',
                linkedResource: req.body.linkedResource || '',
                applianceRequired: null, // Will be set if applianceId is present
                applianceLockId: req.body.applianceId || null 
            };
            
            // Link to dummy household
            if (req.body.householdId) {
                household = dummyHouseholds.find(h => h._id.toString() === req.body.householdId.toString());
                if (household) {
                    if (!household.taskIds) household.taskIds = [];
                    household.taskIds.push(newTask._id.toString());
                }
            }

            // Handle appliance locking for dummy data
            if (household && req.body.applianceId) {
                const appliance = household.appliances.find(a => a._id.toString() === req.body.applianceId.toString());
                if (appliance) {
                    if (appliance.lockedBy && appliance.lockedBy.taskId) {
                        return res.status(409).json({ success: false, message: `Appliance "${appliance.name}" is currently in use.` });
                    }
                    newTask.applianceRequired = appliance.name;
                    await lockAppliance(household._id, req.body.applianceId, newTask._id, req.body.createdBy);
                }
            }
            dummyTasks.push(newTask);

            // Update dummy user's taskIds
            if (req.body.assignedTo && req.body.assignedTo !== '') {
                const user = dummyUsers.find(u => u._id.toString() === req.body.assignedTo.toString());
                if (user && user.projectData?.taskIds) {
                    user.projectData.taskIds.push(newTask._id.toString());
                }
            }

        } else { //IF LIVE MONGODB
            // Validate and lock appliance before creating task
            if (req.body.applianceId && req.body.householdId) {
                household = await Household.findById(req.body.householdId);
                if (!household) {
                    return res.status(404).json({ success: false, message: 'Household not found.' });
                }
                const appliance = getApplianceById(household, req.body.applianceId);
                if (!appliance) {
                    return res.status(404).json({ success: false, message: 'Appliance not found in household.' });
                }
                if (appliance.lockedBy && appliance.lockedBy.taskId) {
                    return res.status(409).json({ success: false, message: `Appliance "${appliance.name}" is currently in use.` });
                }
                // Store appliance name for task
                req.body.applianceRequired = appliance.name;
            }

            newTask = await Task.create({
                taskId: `task-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
                title: req.body.title,
                status: req.body.status || 1, 
                assignedTo: req.body.assignedTo || null,
                createdBy: req.body.createdBy,
                householdId: req.body.householdId || null, 
                priority: req.body.priority || 0,
                dueDate: req.body.dueDate || null,
                description: req.body.description || '',
                linkedResource: req.body.linkedResource || '',
                applianceRequired: req.body.applianceRequired || null, 
                applianceLockId: req.body.applianceId || null 
            });
            console.log('New Task Created:', newTask);
            
            // Add task ID to user's taskIds array
            if (req.body.assignedTo) {
                await User.findByIdAndUpdate(
                    req.body.assignedTo,
                    { $push: { 'projectData.taskIds': newTask._id } }
                );
            }
            
            // If household task, add to household's taskIds array and lock appliance
            if (req.body.householdId) {
                if (!household) { 
                    household = await Household.findById(req.body.householdId);
                }
                if (household) {
                    household.taskIds.push(newTask._id);
                    if (req.body.applianceId) {
                        await lockAppliance(household._id, req.body.applianceId, newTask._id, req.body.createdBy);
                    }
                    await household.save();
                }
            }
        }
            
        res.status(201).json({
            success: true,
            message: 'Task created successfully',
            task: newTask
        });
            
    } catch (error) {
        console.error('Error creating task:', error);
        res.status(500).json({
            success: false,
            message: 'Error creating task',
            error: error.message
        });
    }
})

// PUT update task (for dragging, reassigning, editing)
router.put('/:id', async (req, res) => {
    try {
        let updatedTask;
        let oldTask;
        let household;

        if (USE_DUMMY) {
            const index = dummyTasks.findIndex(t => t._id.toString() === req.params.id);
            if (index === -1) {
                return res.status(404).json({ success: false, message: 'Task not found' });
            }
            oldTask = { ...dummyTasks[index] }; 
            
            // Link to dummy household
            if (oldTask.householdId) {
                household = dummyHouseholds.find(h => h._id.toString() === oldTask.householdId.toString());
            }

            if (household) {
                const oldApplianceLockId = oldTask.applianceLockId ? oldTask.applianceLockId.toString() : null;
                const newApplianceId = req.body.applianceId ? req.body.applianceId.toString() : null;
                const currentUserId = req.body.createdBy; // Assuming createdBy is available from token/session

                // Handle appliance changes
                if (newApplianceId !== oldApplianceLockId) {
                    // Unlock old appliance if any
                    if (oldApplianceLockId) {
                        await unlockAppliance(household._id, oldApplianceLockId);
                    }
                    // Lock new appliance
                    if (newApplianceId) {
                        const newAppliance = getApplianceById(household, newApplianceId);
                        if (!newAppliance) {
                             return res.status(404).json({ success: false, message: 'New appliance not found in household.' });
                        }
                        if (newAppliance.lockedBy && newAppliance.lockedBy.taskId) {
                            return res.status(409).json({ success: false, message: `Appliance "${newAppliance.name}" is currently in use.` });
                        }
                        await lockAppliance(household._id, newApplianceId, oldTask._id, currentUserId);
                        req.body.applianceRequired = newAppliance.name;
                    } else {
                        req.body.applianceRequired = null;
                    }
                }

                // Handle status change
                if (req.body.status && req.body.status !== oldTask.status && oldApplianceLockId) {
                    if (parseInt(req.body.status) === 4) { // Status changed to Completed
                        await unlockAppliance(household._id, oldApplianceLockId);
                    } else if (oldTask.status === 4 && parseInt(req.body.status) !== 4) { // Status changed from Completed
                        // Re-lock if still associated
                        const appliance = getApplianceById(household, oldApplianceLockId);
                        if (appliance && appliance.lockedBy && appliance.lockedBy.taskId && appliance.lockedBy.taskId.toString() !== oldTask._id.toString()) {
                            return res.status(409).json({ success: false, message: `Appliance "${appliance.name}" is currently in use by another task.` });
                        }
                        await lockAppliance(household._id, oldApplianceLockId, oldTask._id, currentUserId);
                    }
                }
            }

            // Update dummy user's taskIds if assignedTo is changed
            if (req.body.assignedTo && oldTask.assignedTo && req.body.assignedTo.toString() !== oldTask.assignedTo.toString()) {
                // Remove from old user
                const oldUser = dummyUsers.find(u => u._id.toString() === oldTask.assignedTo.toString());
                if (oldUser?.projectData?.taskIds) {
                    oldUser.projectData.taskIds = oldUser.projectData.taskIds.filter(id => id !== oldTask._id.toString());
                }
                // Add to new user
                const newUser = dummyUsers.find(u => u._id.toString() === req.body.assignedTo.toString());
                if (newUser) {
                    if (!newUser.projectData) newUser.projectData = {};
                    if (!newUser.projectData.taskIds) newUser.projectData.taskIds = [];
                    newUser.projectData.taskIds.push(oldTask._id.toString());
                }
            } else if (req.body.assignedTo && !oldTask.assignedTo) {
                // Was unassigned, now assigned
                const newUser = dummyUsers.find(u => u._id.toString() === req.body.assignedTo.toString());
                if (newUser) {
                    if (!newUser.projectData) newUser.projectData = {};
                    if (!newUser.projectData.taskIds) newUser.projectData.taskIds = [];
                    newUser.projectData.taskIds.push(oldTask._id.toString());
                }
            } else if (!req.body.assignedTo && oldTask.assignedTo) {
                // Was assigned, now unassigned
                const oldUser = dummyUsers.find(u => u._id.toString() === oldTask.assignedTo.toString());
                if (oldUser?.projectData?.taskIds) {
                    oldUser.projectData.taskIds = oldUser.projectData.taskIds.filter(id => id !== oldTask._id.toString());
                }
            }
            
            dummyTasks[index] = { ...dummyTasks[index], ...req.body };
            updatedTask = dummyTasks[index];
        } else { //IF LIVE MONGODB
            oldTask = await Task.findById(req.params.id);
            if (!oldTask) {
                return res.status(404).json({ success: false, message: 'Task not found' });
            }

            let newApplianceName = oldTask.applianceRequired;
            const oldApplianceLockId = oldTask.applianceLockId ? oldTask.applianceLockId.toString() : null;
            const newApplianceId = req.body.applianceId ? req.body.applianceId.toString() : null;
            const currentUserId = req.body.createdBy; // Assuming createdBy is available from token/session
            
            // Fetch household if an appliance is involved
            if (oldTask.householdId) {
                household = await Household.findById(oldTask.householdId);
                if (!household) {
                    return res.status(404).json({ success: false, message: 'Household not found.' });
                }
            } else if (req.body.householdId) { // Task is becoming a household task
                 household = await Household.findById(req.body.householdId);
                if (!household) {
                    return res.status(404).json({ success: false, message: 'Household not found.' });
                }
            }

            // --- Appliance Locking/Unlocking Logic ---
            if (newApplianceId !== oldApplianceLockId) { // Appliance association changed
                if (oldApplianceLockId) {
                    await unlockAppliance(household._id, oldApplianceLockId);
                }
                if (newApplianceId) {
                    const appliance = getApplianceById(household, newApplianceId);
                    if (!appliance) {
                        return res.status(404).json({ success: false, message: 'New appliance not found in household.' });
                    }
                    if (appliance.lockedBy && appliance.lockedBy.taskId && appliance.lockedBy.taskId.toString() !== oldTask._id.toString()) {
                        return res.status(409).json({ success: false, message: `Appliance "${appliance.name}" is currently in use by another task.` });
                    }
                    await lockAppliance(household._id, newApplianceId, oldTask._id, currentUserId);
                    newApplianceName = appliance.name;
                } else {
                    newApplianceName = null;
                }
            } else if (newApplianceId && parseInt(req.body.status) !== oldTask.status) { // Status changed for same appliance
                if (parseInt(req.body.status) === 4) { // Status changed to Completed
                    await unlockAppliance(household._id, newApplianceId);
                } else if (oldTask.status === 4 && parseInt(req.body.status) !== 4) { // Status changed from Completed to another status
                    const appliance = getApplianceById(household, newApplianceId);
                    if (appliance && appliance.lockedBy && appliance.lockedBy.taskId && appliance.lockedBy.taskId.toString() !== oldTask._id.toString()) {
                        return res.status(409).json({ success: false, message: `Appliance "${appliance.name}" is currently in use by another task.` });
                    }
                    await lockAppliance(household._id, newApplianceId, oldTask._id, currentUserId);
                }
            }
            // --- End Appliance Locking/Unlocking Logic ---

            const updateFields = {
                title: req.body.title,
                description: req.body.description,
                priority: req.body.priority,
                dueDate: req.body.dueDate,
                assignedTo: req.body.assignedTo,
                status: req.body.status,
                applianceRequired: newApplianceName, // Set the name
                applianceLockId: newApplianceId // Set the ID
            };
            
            // Update assignedTo user's taskIds if changed (Live MongoDB)
            if (req.body.assignedTo && oldTask.assignedTo && req.body.assignedTo.toString() !== oldTask.assignedTo.toString()) {
                await User.findByIdAndUpdate(oldTask.assignedTo, { $pull: { 'projectData.taskIds': oldTask._id } });
                await User.findByIdAndUpdate(req.body.assignedTo, { $push: { 'projectData.taskIds': oldTask._id } });
            } else if (req.body.assignedTo && !oldTask.assignedTo) {
                await User.findByIdAndUpdate(req.body.assignedTo, { $push: { 'projectData.taskIds': oldTask._id } });
            } else if (!req.body.assignedTo && oldTask.assignedTo) {
                await User.findByIdAndUpdate(oldTask.assignedTo, { $pull: { 'projectData.taskIds': oldTask._id } });
            }

            // Perform actual task update
            updatedTask = await Task.findByIdAndUpdate(
                req.params.id,
                updateFields,
                { new: true, runValidators: true }
            );
        }
        
        if (!updatedTask) {
            return res.status(404).json({ success: false, message: 'Task not found' });
        }
        
        res.json({
            success: true,
            message: 'Task updated successfully',
            task: updatedTask
        });
        
    } catch (error) {
        console.error('Error updating task:', error);
        if (error.code === 11000) { 
            return res.status(409).json({
                success: false,
                message: 'Duplicate key error or appliance already in use.',
                error: error.message
            });
        }
        res.status(500).json({
            success: false,
            message: 'Error updating task',
            error: error.message
        });
    }
});

// DELETE a task
router.delete('/:id', async (req, res) => {
    try {
        let task;
        if (USE_DUMMY) {
            const index = dummyTasks.findIndex(t => t._id.toString() === req.params.id);
            if (index === -1) {
                return res.status(404).json({ success: false, message: 'Task not found' });
            }
            task = dummyTasks[index];

            // Unlock appliance if any
            if (task.applianceLockId && task.householdId) {
                await unlockAppliance(task.householdId, task.applianceLockId);
            }
            
            // Remove task ID from user's taskIds
            if (task.assignedTo) { 
                const user = dummyUsers.find(u => u._id.toString() === task.assignedTo.toString());
                if (user?.projectData?.taskIds) { 
                    user.projectData.taskIds = user.projectData.taskIds.filter(id => id !== task._id.toString());
                }
            }
            
            // Remove task ID from household's taskIds
            if (task.householdId) { 
                const household = dummyHouseholds.find(h => h._id.toString() === task.householdId.toString());
                if (household?.taskIds) { 
                    household.taskIds = household.taskIds.filter(id => id !== task._id.toString());
                }
            }
            
            // Remove task from array
            dummyTasks.splice(index, 1);
        } else {
            task = await Task.findById(req.params.id);
        
            if (!task) {
                return res.status(404).json({ success: false, message: 'Task not found' });
            }

            // Unlock appliance if any
            if (task.applianceLockId && task.householdId) {
                await unlockAppliance(task.householdId, task.applianceLockId);
            }
            
            // Remove task ID from user's taskIds array
            if (task.assignedTo) {
                await User.findByIdAndUpdate(
                    task.assignedTo,
                    { $pull: { 'projectData.taskIds': task._id } })
            }
            
            // Remove task ID from household's taskIds array
            if (task.householdId) {
                await mongoose.model('household').findByIdAndUpdate(
                    task.householdId,
                    { $pull: { taskIds: task._id } })
            }
            
            // Delete the task
            await Task.findByIdAndDelete(req.params.id);
        }
        
        res.json({
            success: true,
            message: 'Task deleted successfully'
        });
        
    } catch (error) {
        console.error('Error deleting task:', error);
        res.status(500).json({
            success: false,
            message: 'Error deleting task',
            error: error.message
        });
    }
});

export default router;