// household-taskboard.js - Client-side JavaScript for the household task board

import { initializeDragAndDrop } from './modules/drag-drop.js';
import { initializeModal, initializeFilterButton } from './modules/modal-manager.js';
import { createTask, updateTaskStatus } from './modules/task-api.js';

document.addEventListener('DOMContentLoaded', function() {
    // Get household ID from page (hardcoded for now, should come from session/auth)
    const householdId = 'household001';

    // Initialize modal with household-specific form submission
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
                assignedTo: document.getElementById('assignedMember').value || null,
                dueDate: document.getElementById('dueDate').value || null,
                status: 1, // Default to "To Do"
                householdId: householdId,
                createdBy: 'user001' // Hardcoded for now, should come from session/auth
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

    // Initialize drag and drop with household-specific drop handler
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
