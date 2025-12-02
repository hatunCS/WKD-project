// modal-manager.js - Shared modal management functionality

/**
 * Initializes modal functionality with subtask support
 * @param {Object} config - Configuration object
 * @param {string} config.modalId - ID of the modal element
 * @param {string} config.openBtnId - ID of the button to open modal
 * @param {string} config.formId - ID of the form inside modal
 * @param {string} config.cancelBtnId - ID of the cancel button inside modal
 * @param {string} [config.addSubtaskBtnId='addSubtaskBtn'] - ID of the add subtask button
 * @param {string} [config.subtasksListId='subtasksList'] - ID of the subtasks list container
 * @param {Function} config.onSubmit - Callback when form is submitted, receives formData
 * @returns {Object} - Object with modal control functions
 */
export function initializeModal(config) {
    const { modalId, openBtnId, formId, cancelBtnId, onSubmit, onOpen, addSubtaskBtnId = 'addSubtaskBtn', subtasksListId = 'subtasksList' } = config;

    // Modal elements
    const modal = document.getElementById(modalId);
    const openBtn = document.getElementById(openBtnId);
    const closeModalBtn = modal.querySelector('.close-modal');
    const cancelBtn = document.getElementById(cancelBtnId);
    const form = document.getElementById(formId);

    // Subtask elements
    const addSubtaskBtn = document.getElementById(addSubtaskBtnId);
    const subtasksList = document.getElementById(subtasksListId);
    let subtaskCounter = 0;

    // Open modal
    function openModal() {
        modal.style.display = 'block';
        document.body.style.overflow = 'hidden';
        if (onOpen && typeof onOpen === 'function') {
            onOpen(modal); // Execute onOpen callback, passing the modal element
        }
    }

    // Close modal and reset form
    function closeModal() {
        modal.style.display = 'none';
        document.body.style.overflow = 'auto';
        form.reset();
        if (subtasksList) { // Check if subtasksList exists before manipulating
            subtasksList.innerHTML = '';
            subtaskCounter = 0;
        }
    }

    // Add subtask
    function addSubtask() {
        subtaskCounter++;
        const subtaskId = `subtask-${subtaskCounter}`;

        const subtaskItem = document.createElement('div');
        subtaskItem.className = 'subtask-item';
        subtaskItem.setAttribute('data-subtask-id', subtaskId);

        subtaskItem.innerHTML = `
            <input
                type="text"
                id="${subtaskId}"
                name="subtasks[]"
                class="form-control subtask-input"
                placeholder="Enter subtask title"
            >
            <button type="button" class="btn-remove-subtask" data-subtask-id="${subtaskId}">
                ×
            </button>
        `;

        if (subtasksList) { // Check if subtasksList exists before appending
            subtasksList.appendChild(subtaskItem);
            document.getElementById(subtaskId).focus();

            // Add remove button listener
            const removeBtn = subtaskItem.querySelector('.btn-remove-subtask');
            removeBtn.addEventListener('click', function() {
                subtaskItem.remove();
            });
        }
    }

    // Get subtasks from form
    function getSubtasks() {
        if (!subtasksList) return []; // If no subtasksList, return empty array
        const subtaskInputs = subtasksList.querySelectorAll('.subtask-input');
        const subtasks = [];
        subtaskInputs.forEach(input => {
            if (input.value.trim() !== '') {
                subtasks.push(input.value.trim());
            }
        });
        return subtasks;
    }

    // Event listeners
    openBtn.addEventListener('click', openModal);
    closeModalBtn.addEventListener('click', closeModal);
    cancelBtn.addEventListener('click', closeModal);

    window.addEventListener('click', function(event) {
        if (event.target === modal) {
            closeModal();
        }
    });

    if (addSubtaskBtn) {
        addSubtaskBtn.addEventListener('click', addSubtask);
    }

    // Form submission
    form.addEventListener('submit', async function(event) {
        event.preventDefault();

        // Get subtasks
        const subtasks = getSubtasks();
        if (subtasks.length > 0) {
            console.log('Subtasks:', subtasks);
        }

        // Call the provided callback
        await onSubmit(form, subtasks);

        closeModal();
    });

    // Set minimum date for due date picker to today
    const dueDateInput = document.getElementById('dueDate');
    if (dueDateInput) {
        const today = new Date().toISOString().split('T')[0];
        dueDateInput.setAttribute('min', today);
    }

    // Return control functions
    return {
        open: openModal,
        close: closeModal,
        addSubtask,
        getSubtasks
    };
}

/**
 * Initializes filter button (placeholder functionality)
 * @param {string} btnId - ID of the filter button
 */
export function initializeFilterButton(btnId) {
    const filterBtn = document.getElementById(btnId);
    if (filterBtn) {
        filterBtn.addEventListener('click', function() {
            console.log('Filter button clicked - functionality to be implemented');
            alert('Filter functionality coming soon!');
        });
    }
}

/**
 * Initializes edit modal functionality
 * @param {Object} config - Configuration object
 * @param {string} config.modalId - ID of the modal element
 * @param {string} config.formId - ID of the form inside modal
 * @param {Function} config.onSubmit - Callback when form is submitted
 * @param {Function} [config.onOpen] - Optional callback function to execute when the modal is opened. Receives the task data and modal element.
 * @param {string} [config.editAddSubtaskBtnId='editAddSubtaskBtn'] - ID of the add subtask button
 * @param {string} [config.editSubtasksListId='editSubtasksList'] - ID of the subtasks list container
 * @returns {Object} - Object with modal control functions
 */
export function initializeEditModal(config) {
    const { modalId, formId, onSubmit, onOpen, editAddSubtaskBtnId = 'editAddSubtaskBtn', editSubtasksListId = 'editSubtasksList' } = config;

    const modal = document.getElementById(modalId);
    const closeModalBtn = modal.querySelector('.close-modal');
    const cancelBtn = modal.querySelector('#cancelEditTaskBtn');
    const form = document.getElementById(formId);

    // Subtask elements
    const addSubtaskBtn = document.getElementById(editAddSubtaskBtnId);
    const subtasksList = document.getElementById(editSubtasksListId);
    let subtaskCounter = 0;

    // Open modal and populate with task data
    function openModal(taskData) {
        // Populate form fields
        document.getElementById('editTaskId').value = taskData._id;
        document.getElementById('editTaskTitle').value = taskData.title || '';
        document.getElementById('editTaskDescription').value = taskData.description || '';
        document.getElementById('editTaskPriority').value = taskData.priority || 0;

        // Format date for input[type="date"]
        if (taskData.dueDate) {
            const date = new Date(taskData.dueDate);
            const formattedDate = date.toISOString().split('T')[0];
            document.getElementById('editDueDate').value = formattedDate;
        } else {
            document.getElementById('editDueDate').value = '';
        }

        modal.style.display = 'block';
        document.body.style.overflow = 'hidden';
        if (onOpen && typeof onOpen === 'function') {
            onOpen(taskData, modal); // Execute onOpen callback, passing taskData and modal element
        }
    }

    // Close modal and reset form
    function closeModal() {
        modal.style.display = 'none';
        document.body.style.overflow = 'auto';
        form.reset();
        if (subtasksList) { // Check if subtasksList exists before manipulating
            subtasksList.innerHTML = '';
            subtaskCounter = 0;
        }
    }

    // Add subtask
    function addSubtask() {
        subtaskCounter++;
        const subtaskId = `edit-subtask-${subtaskCounter}`;

        const subtaskItem = document.createElement('div');
        subtaskItem.className = 'subtask-item';
        subtaskItem.setAttribute('data-subtask-id', subtaskId);

        subtaskItem.innerHTML = `
            <input
                type="text"
                id="${subtaskId}"
                name="subtasks[]"
                class="form-control subtask-input"
                placeholder="Enter subtask title"
            >
            <button type="button" class="btn-remove-subtask" data-subtask-id="${subtaskId}">
                ×
            </button>
        `;

        if (subtasksList) { // Check if subtasksList exists before appending
            subtasksList.appendChild(subtaskItem);
            document.getElementById(subtaskId).focus();

            const removeBtn = subtaskItem.querySelector('.btn-remove-subtask');
            removeBtn.addEventListener('click', function() {
                subtaskItem.remove();
            });
        }
    }

    // Get subtasks from form
    function getSubtasks() {
        if (!subtasksList) return []; // If no subtasksList, return empty array
        const subtaskInputs = subtasksList.querySelectorAll('.subtask-input');
        const subtasks = [];
        subtaskInputs.forEach(input => {
            if (input.value.trim() !== '') {
                subtasks.push(input.value.trim());
            }
        });
        return subtasks;
    }

    // Event listeners
    closeModalBtn.addEventListener('click', closeModal);
    cancelBtn.addEventListener('click', closeModal);

    window.addEventListener('click', function(event) {
        if (event.target === modal) {
            closeModal();
        }
    });

    if (addSubtaskBtn) {
        addSubtaskBtn.addEventListener('click', addSubtask);
    }

    // Form submission
    form.addEventListener('submit', async function(event) {
        event.preventDefault();

        const subtasks = getSubtasks();
        if (subtasks.length > 0) {
            console.log('Subtasks:', subtasks);
        }

        await onSubmit(form, subtasks);
        closeModal();
    });

    // Set minimum date for due date picker to today
    const dueDateInput = document.getElementById('editDueDate');
    if (dueDateInput) {
        const today = new Date().toISOString().split('T')[0];
        dueDateInput.setAttribute('min', today);
    }

    return {
        open: openModal,
        close: closeModal
    };
}

/**
 * Initializes delete confirmation modal
 * @param {Object} config - Configuration object
 * @param {string} config.modalId - ID of the modal element
 * @param {Function} config.onConfirm - Callback when delete is confirmed
 * @returns {Object} - Object with modal control functions
 */
export function initializeDeleteConfirmationModal(config) {
    const { modalId, onConfirm } = config;

    const modal = document.getElementById(modalId);
    const closeModalBtn = modal.querySelector('.close-modal');
    const cancelBtn = document.getElementById('cancelDeleteBtn');
    const confirmBtn = document.getElementById('confirmDeleteBtn');
    const taskTitleElement = document.getElementById('deleteTaskTitle');

    let currentTaskId = null;

    // Open modal with task info
    function openModal(taskId, taskTitle) {
        currentTaskId = taskId;
        taskTitleElement.textContent = `"${taskTitle}"`;
        modal.style.display = 'block';
        document.body.style.overflow = 'hidden';
    }

    // Close modal
    function closeModal() {
        modal.style.display = 'none';
        document.body.style.overflow = 'auto';
        currentTaskId = null;
        taskTitleElement.textContent = '';
    }

    // Event listeners
    closeModalBtn.addEventListener('click', closeModal);
    cancelBtn.addEventListener('click', closeModal);

    confirmBtn.addEventListener('click', async function() {
        if (currentTaskId) {
            await onConfirm(currentTaskId);
            closeModal();
        }
    });

    window.addEventListener('click', function(event) {
        if (event.target === modal) {
            closeModal();
        }
    });

    return {
        open: openModal,
        close: closeModal
    };
}
