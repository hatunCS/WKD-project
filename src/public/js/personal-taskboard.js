// personal-taskboard.js - Client-side JavaScript for the personal task board

import { initializeDragAndDrop } from './modules/drag-drop.js';
import { initializeModal, initializeFilterButton } from './modules/modal-manager.js';
import { createTask, updateTaskStatus } from './modules/task-api.js';

document.addEventListener('DOMContentLoaded', function() {
    // Get user ID from page data attribute
    const userId = document.body.dataset.userId;

    // Initialize modal with personal-specific form submission
    initializeModal({
        modalId: 'addTaskModal',
        openBtnId: 'addTaskBtn',
        formId: 'addTaskForm',
        onSubmit: async (form, subtasks) => {
            // Get form data
            const formData = {
                title: document.getElementById('taskTitle').value,
                description: document.getElementById('taskDescription').value,
                priority: parseInt(document.getElementById('taskPriority').value),
                dueDate: document.getElementById('dueDate').value || null,
                status: 1, // Default to "To Do"
                createdBy: userId,
                assignedTo: userId
            };

            try {
                const result = await createTask(formData);

                if (result.success) {
                    // Reload the page to show new task
                    location.reload();
                } else {
                    alert('Error creating task: ' + result.message);
                }
            } catch (error) {
                alert('Network error: ' + error.message);
            }
        }
    });

    // Initialize filter button
    initializeFilterButton('filterTaskBtn');

    // Initialize drag and drop with personal-specific drop handler
    initializeDragAndDrop(async (taskId, oldStatus, newStatus) => {
        try {
            const result = await updateTaskStatus(taskId, newStatus);

            if (!result.success) {
                alert('Error updating task: ' + result.message);
                return false; // Signal to revert the move
            }

            return true; // Signal success
        } catch (error) {
            alert('Network error: ' + error.message);
            return false; // Signal to revert the move
        }
    });
});