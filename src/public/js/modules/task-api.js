// task-api.js - Shared API operations for task management

/**
 * Gets a single task by ID via API
 * @param {string} taskId - ID of the task to fetch
 * @returns {Promise<Object>} - API response with task data
 */
export async function getTask(taskId) {
    try {
        const response = await fetch(`/api/tasks/${taskId}`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json'
            }
        });

        const result = await response.json();
        return result;
    } catch (error) {
        console.error('Error fetching task:', error);
        throw error;
    }
}

/**
 * Creates a new task via API
 * @param {Object} taskData - Task data to create
 * @returns {Promise<Object>} - API response
 */
export async function createTask(taskData) {
    try {
        const response = await fetch('/api/tasks', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(taskData)
        });

        const result = await response.json();
        return result;
    } catch (error) {
        console.error('Error creating task:', error);
        throw error;
    }
}

/**
 * Updates a task's status via API
 * @param {string} taskId - ID of the task to update
 * @param {number} newStatus - New status value
 * @returns {Promise<Object>} - API response
 */
export async function updateTaskStatus(taskId, newStatus) {
    try {
        const response = await fetch(`/api/tasks/${taskId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ status: newStatus })
        });

        const result = await response.json();
        return result;
    } catch (error) {
        console.error('Error updating task status:', error);
        throw error;
    }
}

/**
 * Updates a task via API
 * @param {string} taskId - ID of the task to update
 * @param {Object} updateData - Data to update
 * @returns {Promise<Object>} - API response
 */
export async function updateTask(taskId, updateData) {
    try {
        const response = await fetch(`/api/tasks/${taskId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(updateData)
        });

        const result = await response.json();
        return result;
    } catch (error) {
        console.error('Error updating task:', error);
        throw error;
    }
}

/**
 * Deletes a task via API
 * @param {string} taskId - ID of the task to delete
 * @returns {Promise<Object>} - API response
 */
export async function deleteTask(taskId) {
    try {
        const response = await fetch(`/api/tasks/${taskId}`, {
            method: 'DELETE',
            headers: {
                'Content-Type': 'application/json'
            }
        });

        const result = await response.json();
        return result;
    } catch (error) {
        console.error('Error deleting task:', error);
        throw error;
    }
}

/**
 * Fetches all tasks via API
 * @param {Object} filters - Optional filters for tasks
 * @returns {Promise<Array>} - Array of tasks
 */
export async function fetchTasks(filters = {}) {
    try {
        const queryParams = new URLSearchParams(filters);
        const response = await fetch(`/api/tasks?${queryParams}`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json'
            }
        });

        const result = await response.json();
        return result;
    } catch (error) {
        console.error('Error fetching tasks:', error);
        throw error;
    }
}
