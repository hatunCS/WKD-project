import Household from '../models/schemas/household.js';
import Task from '../models/schemas/task.js';
import User from '../models/schemas/user.js';
import { tasks as dummyTasks } from '../data/tasks.js';
import { users as dummyUsers } from '../data/users.js';
import { households as dummyHouseholds } from '../data/households.js';
import { Router } from 'express';
const router = Router();

// Toggle this to switch between dummy data and live database
const USE_DUMMY = process.env.USE_DUMMY_DATA === 'true';

// GET a single task by ID
router.get('/:id', async (req, res) => {
    try {
        // Find task by ID
        let task; //changed task to 'let task' instead of a constant since we're conditonally toggling between getting from dummy data vs live db
        
        if (USE_DUMMY) {
            task = dummyTasks.find(t => t.taskId === req.params.id);
        } else { //IF LIVE MONGODB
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
        // Create new task with data from request body
        let newTask
        
        if (USE_DUMMY) {
            const taskId = `task${dummyTasks.length + 1}`;
            newTask = {
                taskId: taskId,
                _id: taskId,
                title: req.body.title,
                status: req.body.status || 1,
                assignedTo: req.body.assignedTo,
                createdBy: req.body.createdBy,
                householdId: req.body.householdId || null,
                priority: req.body.priority || 0,
                dueDate: req.body.dueDate || null,
                description: req.body.description || '',
                linkedResource: req.body.linkedResource || '',
                applianceRequired: req.body.applianceRequired || null
            };
            dummyTasks.push(newTask);
            
            // Update dummy user's taskIds
            if (req.body.assignedTo) {
                const user = dummyUsers.find(u => u.googleId === req.body.assignedTo);
                if (user && user.taskIds) {
                    if (!user.taskIds.taskId) user.taskIds.taskId = [];
                    user.taskIds.taskId.push(taskId);
                }
            }
            
            // Update dummy household's taskIds
            if (req.body.householdId) {
                const household = dummyHouseholds.find(h => h.householdId === req.body.householdId);
                if (household && household.taskIds) {
                    if (!household.taskIds.taskId) household.taskIds.taskId = [];
                    household.taskIds.taskId.push(taskId);
                }
            }
        } else { //IF LIVE MONGODB
            newTask = await Task.create({
                title: req.body.title,
                status: req.body.status || 1, // Default to 'To Do'
                assignedTo: req.body.assignedTo,
                createdBy: req.body.createdBy,
                householdId: req.body.householdId || null, // null for personal tasks
                priority: req.body.priority || 0,
                dueDate: req.body.dueDate || null,
                description: req.body.description || '',
                linkedResource: req.body.linkedResource || '',
                applianceRequired: req.body.applianceRequired || null
            });
            
            // Add task ID to user's taskIds array
            if (req.body.assignedTo) {
                await User.findByIdAndUpdate(
                    req.body.assignedTo,
                    { $push: { 'projectData.taskIds': newTask._id } }
                );
            }
            
            // If household task, add to household's taskIds array
            if (req.body.householdId) {
                await Household.findByIdAndUpdate(
                    req.body.householdId,
                    { $push: { taskIds: newTask._id } }
                );
            }
        }
            
        res.status(201).json({
            success: true,
            message: 'Task created successfully',
                task: newTask
        });
            
    } catch (error) {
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
        // Find and update task
        let updatedTask;
        
        if (USE_DUMMY) {
            const index = dummyTasks.findIndex(t => t.taskId === req.params.id);
            if (index === -1) {
                return res.status(404).json({
                    success: false,
                    message: 'Task not found'
                });
            }
            
            // If assignedTo is being changed, update user references
            const oldTask = dummyTasks[index];
            if (req.body.assignedTo && oldTask.assignedTo?.googleId?.[0] !== req.body.assignedTo) {
                // Remove from old user
                if (oldTask.assignedTo?.googleId?.[0]) {
                    const oldUser = dummyUsers.find(u => u.googleId === oldTask.assignedTo.googleId[0]);
                    if (oldUser?.taskIds?.taskId) {
                        oldUser.taskIds.taskId = oldUser.taskIds.taskId.filter(id => id !== oldTask.taskId);
                    }
                }
                
                // Add to new user
                const newUser = dummyUsers.find(u => u.googleId === req.body.assignedTo);
                if (newUser) {
                    if (!newUser.taskIds) newUser.taskIds = {};
                    if (!newUser.taskIds.taskId) newUser.taskIds.taskId = [];
                    newUser.taskIds.taskId.push(oldTask.taskId);
                }
            }
            
            dummyTasks[index] = { ...dummyTasks[index], ...req.body };
            updatedTask = dummyTasks[index];
        } else {
            updatedTask = await Task.findByIdAndUpdate(
                req.params.id,
                req.body,
                { new: true, runValidators: true } // Return updated doc, run schema validations
            );
        }
        // If task not found, return 404
        if (!updatedTask) {
            return res.status(404).json({
                success: false,
                message: 'Task not found'
            });
        }
        
        res.json({
            success: true,
            message: 'Task updated successfully',
            task: updatedTask
        });
        
    } catch (error) {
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
        // Find task first to get its references
        let task;
        if (USE_DUMMY) {
            const index = dummyTasks.findIndex(t => t.taskId === req.params.id);
            if (index === -1) {
                return res.status(404).json({
                    success: false,
                    message: 'Task not found'
                });
            }
            
            task = dummyTasks[index];
            
            // Remove task ID from user's taskIds
            if (task.assignedTo?.googleId?.[0]) {
                const user = dummyUsers.find(u => u.googleId === task.assignedTo.googleId[0]);
                if (user?.taskIds?.taskId) {
                    user.taskIds.taskId = user.taskIds.taskId.filter(id => id !== task.taskId);
                }
            }
            
            // Remove task ID from household's taskIds
            if (task.householdId?.householdId?.[0]) {
                const household = dummyHouseholds.find(h => h.householdId === task.householdId.householdId[0]);
                if (household?.taskIds?.taskId) {
                    household.taskIds.taskId = household.taskIds.taskId.filter(id => id !== task.taskId);
                }
            }
            
            // Remove task from array
            dummyTasks.splice(index, 1);
        } else {
            task = await Task.findById(req.params.id);
        
            if (!task) {
                return res.status(404).json({
                    success: false,
                    message: 'Task not found'
                });
            }
            
            // Remove task ID from user's taskIds array
            if (task.assignedTo) {
                await User.findByIdAndUpdate(
                    task.assignedTo,
                    { $pull: { 'projectData.taskIds': task._id } }
                );
            }
            
            // Remove task ID from household's taskIds array
            if (task.householdId) {
                await Household.findByIdAndUpdate(
                    task.householdId,
                    { $pull: { taskIds: task._id } }
                );
            }
            
            // Delete the task
            await Task.findByIdAndDelete(req.params.id);
        }
        
        res.json({
            success: true,
            message: 'Task deleted successfully'
        });
        
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error deleting task',
            error: error.message
        });
    }
});

export default router;