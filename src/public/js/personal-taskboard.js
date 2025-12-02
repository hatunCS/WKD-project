// personal-taskboard.js - Client-side JavaScript for the personal task board

import { initializeDragAndDrop } from './modules/drag-drop.js';
import { initializeModal, initializeEditModal, initializeDeleteConfirmationModal, initializeFilterButton } from './modules/modal-manager.js';
import { createTask, getTask, updateTask, updateTaskStatus, deleteTask } from './modules/task-api.js';

document.addEventListener('DOMContentLoaded', function() {
    // Get user ID from page data attribute
    const userId = document.body.dataset.userId;

    // Initialize add task modal with personal-specific form submission
    initializeModal({
        modalId: 'addTaskModal',
        openBtnId: 'addTaskBtn',
        formId: 'addTaskForm',
        cancelBtnId: 'cancelTaskBtn',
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

    // Initialize edit task modal
    const editModal = initializeEditModal({
        modalId: 'editTaskModal',
        formId: 'editTaskForm',
        onSubmit: async (form, subtasks) => {
            const taskId = document.getElementById('editTaskId').value;
            const updateData = {
                title: document.getElementById('editTaskTitle').value,
                description: document.getElementById('editTaskDescription').value,
                priority: parseInt(document.getElementById('editTaskPriority').value),
                dueDate: document.getElementById('editDueDate').value || null
            };

            try {
                const result = await updateTask(taskId, updateData);

                if (result.success) {
                    location.reload();
                } else {
                    alert('Error updating task: ' + result.message);
                }
            } catch (error) {
                alert('Network error: ' + error.message);
            }
        }
    });

    // Initialize delete confirmation modal
    const deleteModal = initializeDeleteConfirmationModal({
        modalId: 'deleteTaskModal',
        onConfirm: async (taskId) => {
            try {
                const result = await deleteTask(taskId);

                if (result.success) {
                    location.reload();
                } else {
                    alert('Error deleting task: ' + result.message);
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

    // Setup edit and delete button handlers for all task cards
    function setupTaskCardActions() {
        // Edit button handlers
        const editButtons = document.querySelectorAll('.btn-edit-task');
        editButtons.forEach(button => {
            button.addEventListener('click', async (e) => {
                e.stopPropagation(); // Prevent drag from triggering
                const taskId = button.getAttribute('data-task-id');

                try {
                    const result = await getTask(taskId);

                    if (result.success) {
                        editModal.open(result.task);
                    } else {
                        alert('Error fetching task: ' + result.message);
                    }
                } catch (error) {
                    alert('Network error: ' + error.message);
                }
            });
        });

        // Delete button handlers
        const deleteButtons = document.querySelectorAll('.btn-delete-task');
        deleteButtons.forEach(button => {
            button.addEventListener('click', (e) => {
                e.stopPropagation(); // Prevent drag from triggering
                const taskId = button.getAttribute('data-task-id');
                const taskCard = button.closest('.task-card');
                const taskTitle = taskCard.querySelector('.task-title').textContent;

                deleteModal.open(taskId, taskTitle);
            });
        });
    }

    // Initialize task card actions
    setupTaskCardActions();
});