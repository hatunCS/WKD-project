document.addEventListener('DOMContentLoaded', function () {
    const addTaskModal = document.getElementById('add-task-modal');
    setupCreateTaskFormModal(addTaskModal);

    // Open 'Add Task' Modal
    const addTaskBtn = document.getElementById('add-task-button');
    addTaskBtn?.addEventListener('click', () => {
        openModalBtnHandler(addTaskModal);
    });

    // Open 'Filter Task' Modal
    const filterTaskBtn = document.getElementById('filter-task-button');
    filterTaskBtn?.addEventListener('click', () => {
        const modal = document.getElementById('filter-task-modal');
        if (!modal) { return; }
        openModalBtnHandler(modal);
    });
});

function openModalBtnHandler(modal) {
    // unhide modal
    modal.style.display = 'flex';

    // close modal when clicking on close button
    modal.querySelector('.close-modal-button').addEventListener('click', () => clearModal(modal));
    // close modal when clicking outside modal window (on the overlay only)
    modal.addEventListener('click', (event) => {
        // Only close if the click target is the overlay itself, not any child element
        if (event.target === modal) {
            clearModal(modal);
        }
    });
};

function setupCreateTaskFormModal(modal) {
    const createTaskForm = document.getElementById('create-task-form');
    const submitButton = modal.querySelector('button[type="submit"]');
    const originalButtonText = submitButton.textContent;

    const validationLogic = {
        title: (title) => title.length > 0,
        description: (description) => description.length >= 0,
        assignedTo: () => true, // optional field
        priority: (priority) => ['0', '1', '2', '3'].includes(priority),
        dueDate: (dueDate) => !isNaN(new Date(dueDate).getTime()), // check if valid date
    };

    setupFormValidation(validationLogic);

    // Enhanced form submission with AJAX
    submitButton.addEventListener('click', async function (e) {
        e.preventDefault(); // Prevent default form submission

        // Basic client-side validation
        let failedValidation = false;
        for (let [field, validationFn] of Object.entries(validationLogic)) {
            if (!validateField(document.getElementById(field), validationFn)) {
                failedValidation = true;
            }
        }
        if (failedValidation) {
            showMessage('Please correct the highlighted fields before submitting.', true);
            return;
        }

        try {
            setLoadingState(true);

            const formData = new FormData(createTaskForm);
            const response = await createTask(formData);

            if (response.success) {
                // Close modal and add card to the todo list
                createTaskForm.reset();
                clearModal(modal);

                const newCardHtml = createTaskCardHtml(response.task);

                // add new card to the backlog column
                const backlogColumn = document.querySelector('.columns .column:first-child');
                backlogColumn.querySelector('.task-container').insertAdjacentHTML('afterbegin', newCardHtml);

                // open backlog column if it's collapsed
                if (backlogColumn.classList.contains('collapsed')) {
                    backlogColumn.classList.remove('collapsed');
                    backlogColumn.querySelector('.task-container').classList.remove('hidden');
                }

            } else {
                throw new Error(response.message);
            }

        } catch (error) {
            console.error('Error submitting form:', error);
            showMessage(error.message || 'Network error. Please check your connection and try again.', true);
        } finally {
            setLoadingState(false);
        }
    });

    function createTaskCardHtml(task) {
        const priorityMap = {
            0: 'undefined',
            1: 'low',
            2: 'medium',
            3: 'urgent'
        };
        const priorityClass = priorityMap[task.priority] || 'undefined';

        return `
            <div class="task-card" draggable="true" data-task-id="${task._id}" data-task-status="${task.status}">
                <div class="priority-bar ${priorityClass}-priority">
                </div>
                <div class="task-content">
                    <h3 class="task-title">${task.title || 'Untitled Task'}</h3>
                    <p>${task.description || 'No description'}</p>
                    <p>Due on: ${task.dueDate || 'N/A'}</p>
                </div>
            </div>
        `;
    }

    // Function to show loading state
    function setLoadingState(isLoading) {
        if (isLoading) {
            submitButton.textContent = 'Sending...';
            submitButton.disabled = true;
            submitButton.style.opacity = '0.6';
        } else {
            submitButton.textContent = originalButtonText;
            submitButton.disabled = false;
            submitButton.style.opacity = '1';
        }
    }

    // Function to show message to user
    function showMessage(message, isError = false) {
        // Remove existing message
        const existingMessage = document.querySelector('.form-message');
        if (existingMessage) {
            existingMessage.remove();
        }

        // Create new message element
        const messageDiv = document.createElement('div');
        messageDiv.className = `form-message ${isError ? 'error' : 'success'}`;
        messageDiv.textContent = message;

        // Insert message before the form
        createTaskForm.parentNode.insertBefore(messageDiv, createTaskForm);

        // Scroll to message
        messageDiv.scrollIntoView({ behavior: 'smooth', block: 'center' });

        // Auto-hide success messages after 5 seconds
        if (!isError) {
            setTimeout(() => {
                messageDiv.style.transition = 'opacity 0.5s';
                messageDiv.style.opacity = '0';
                setTimeout(() => messageDiv.remove(), 500);
            }, 5000);
        }
    }

    function setupFormValidation(validationLogic) {
        for (let [field, validation] of Object.entries(validationLogic)) {
            setupFieldValidation(field, validation, true);
        }

        function setupFieldValidation(field, validationFn, isRequired) {
            const formField = document.getElementById(field);
            let validationTimeout;
            formField.addEventListener('input', function () {
                clearTimeout(validationTimeout);

                // Debounce validation (wait for user to stop typing)
                validationTimeout = setTimeout(() => validateField(formField, validationFn), 300);
            });
        };
    }

    function validateField(formElement, validationFn) {
        if (validationFn(formElement.value)) {
            formElement.classList.add('success-border');
            formElement.classList.remove('error-border');
            return true;
        } else if (formElement.value.length === 0) {
            // Only show error if required or if there's some invalid input
            formElement.classList.add('error-border');
            formElement.classList.remove('success-border');
            return false;
        } else {
            // No color for optional empty fields
            formElement.classList.remove('error-border');
            formElement.classList.add('success-border');
            return true;
        }
    }

    async function createTask(formData) {
        const response = await fetch('/tasks', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(Object.fromEntries(formData))
        });
        return response.json();
    };
};

function clearModal(modal) {
    const form = modal.querySelector('form');
    form.reset();
    form.querySelectorAll('.success-border, .error-border').forEach(el => {
        el.classList.remove('success-border', 'error-border');
    });
    form.querySelectorAll('.form-message').forEach(msg => msg.remove());
    modal.style.display = 'none';
}