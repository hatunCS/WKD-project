import Household from '../models/schemas/household.js';
import Task from '../models/schemas/task.js';
import User from '../models/schemas/user.js';
import { Router } from 'express';
const router = Router();

// GET a single task by ID
router.get('/:id', async (req, res) => {
    try {
        // Find task by ID
        const task = await Task.findById(req.params.id);
        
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
        const newTask = await Task.create({
            taskId: `task-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
            title: req.body.title,
            status: req.body.status || 1, // Default to 'To Do'
            assignedTo: req.body.assignedTo,
            createdBy: req.body.createdBy, // TODO: should probably be pulled from session user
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
});

// PUT update task (for dragging, reassigning, editing)
router.put('/:id', async (req, res) => {
    try {
        // Find and update task
        const updatedTask = await Task.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true } // Return updated doc, run schema validations
        );
        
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
        const task = await Task.findById(req.params.id);
        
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