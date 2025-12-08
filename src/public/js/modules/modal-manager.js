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
    const { modalId, openBtnId, formId, cancelBtnId, onSubmit, onOpen, addSubtaskBtnId = 'addSubtaskBtn', subtasksListId = 'subtasksList', addApplianceBtnId, appliancesListId} = config;

    // Modal elements
    const modal = document.getElementById(modalId);
    const openBtn = document.getElementById(openBtnId);
    const closeModalBtn = modal.querySelector(".close-modal");
    const cancelBtn = modal.querySelector(`#${cancelBtnId}`);
    const form = document.getElementById(formId);

    // Subtask elements
    const addSubtaskBtn = document.getElementById(addSubtaskBtnId);
    const subtasksList = document.getElementById(subtasksListId);
    let subtaskCounter = 0;

    // Appliance elements
    const addApplianceBtn = addApplianceBtnId
        ? document.getElementById(addApplianceBtnId)
        : null;
    const appliancesList = appliancesListId
        ? document.getElementById(appliancesListId)
        : null;
    let applianceCounter = 0;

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
        modal.style.display = "none";
        document.body.style.overflow = "auto";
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

        const subtaskItem = document.createElement("div");
        subtaskItem.className = "subtask-item";
        subtaskItem.setAttribute("data-subtask-id", subtaskId);

        subtaskItem.innerHTML = `
            <input
                type="text"
                name="subtask-title-${subtaskId}"
                class="form-control subtask-title"
                placeholder="Enter subtask title"
            >
            <textarea
                name="subtask-desc-${subtaskId}"
                class="form-control subtask-description"
                placeholder="Enter subtask description"
                rows="2"
            ></textarea>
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
        subtaskItems.forEach((item) => {
            const subtaskTitle = item.querySelector(".subtask-title");
            const subtaskDescription = item.querySelector(
                ".subtask-description"
            );
            if (subtaskTitle && subtaskTitle.value.trim() !== "") {
                subtasks.push({
                    title: subtaskTitle.value.trim(),
                    description: subtaskDescription
                        ? subtaskDescription.value.trim()
                        : "",
                });
            }
        });
        return subtasks;
    }

    // Add appliance
    function addAppliance() {
        applianceCounter++;
        const applianceId = `appliance-${applianceCounter}`;

        const applianceItem = document.createElement("div");
        applianceItem.className = "appliance-item";
        applianceItem.setAttribute("data-appliance-id", applianceId);

        applianceItem.innerHTML = `
            <input
                type="text"
                name="appliance-name-${applianceId}"
                class="form-control appliance-name"
                placeholder="Enter appliance name"
            >
            <textarea
                name="appliance-notes-${applianceId}"
                class="form-control appliance-notes"
                placeholder="Enter appliance notes"
                rows="2"
            ></textarea>
            <button type="button" class="btn-remove-appliance" data-appliance-id="${applianceId}">
                ×
            </button>
        `;

        appliancesList.appendChild(applianceItem);
        applianceItem.querySelector(".appliance-name").focus();

        // Add remove button listener
        const removeBtn = applianceItem.querySelector(".btn-remove-appliance");
        removeBtn.addEventListener("click", function () {
            applianceItem.remove();
        });
    }

    // Get appliances from form
    function getAppliances() {
        if (!appliancesList) return [];
        const applianceItems =
            appliancesList.querySelectorAll(".appliance-item");
        const appliances = [];
        applianceItems.forEach((item) => {
            const applianceName = item.querySelector(".appliance-name");
            const applianceNotes = item.querySelector(".appliance-notes");
            if (applianceName && applianceName.value.trim() !== "") {
                appliances.push({
                    name: applianceName.value.trim(),
                    notes: applianceNotes ? applianceNotes.value.trim() : "",
                });
            }
        });
        return appliances;
    }

    // Event listeners
    openBtn.addEventListener("click", openModal);
    closeModalBtn.addEventListener("click", closeModal);
    cancelBtn.addEventListener("click", closeModal);

    window.addEventListener("click", function (event) {
        if (event.target === modal) {
            closeModal();
        }
    });

    if (addSubtaskBtn) {
        addSubtaskBtn.addEventListener("click", addSubtask);
    }

    if (addApplianceBtn) {
        addApplianceBtn.addEventListener("click", addAppliance);
    }

    // Form submission
    form.addEventListener("submit", async function (event) {
        event.preventDefault();

        const subtasks = getSubtasks();
        if (subtasks.length > 0) {
            console.log("Subtasks:", subtasks);
        }

        const appliances = getAppliances();
        if (appliances.length > 0) {
            console.log("Appliances:", appliances);
        }

        // Call the provided callback
        await onSubmit(form, subtasks, appliances);

        closeModal();
    });

    // Set minimum date for due date picker to today
    const dueDateInput = document.getElementById("dueDate");
    if (dueDateInput) {
        const today = new Date().toISOString().split("T")[0];
        dueDateInput.setAttribute("min", today);
    }

    // Return control functions
    return {
        open: openModal,
        close: closeModal,
        addSubtask,
        getSubtasks,
        addAppliance,
        getAppliances,
    };
}

/**
 * Initializes filter button
 * @param {Object} config - Configuration object
 * @param {string} config.modalId - ID of the modal element
 * @param {string} config.formId - ID of the form inside modal
 * @param {Function} config.onSubmit - Callback when form is submitted
 * @returns {Object} - Object with modal control functions */
export function initializeFilterButton(config) {
    const { modalId, formId, onSubmit, openBtnId } = config;

    const openModalBtn = document.getElementById(openBtnId);
    const form = document.getElementById(formId);
    const modal = document.getElementById(modalId);
    const closeModalBtn = modal.querySelector('.close-modal');
    const cancelBtn = modal.querySelector('#cancelFilterTasksBtn');
    const resetBtn = modal.querySelector('#resetFilterTasksBtn');

    // Close modal and reset form
    function closeModal() {
        modal.style.display = 'none';
        document.body.style.overflow = 'auto';
        form.reset();
    }

    function openModal(){
        // populate form with current filters in query params
        // get current query params
        const urlParams = new URLSearchParams(window.location.search);
        // set form values based on query params
        for (const [key, value] of urlParams.entries()) {
            const formField = form.elements[key]
            if (!formField) continue;
            
            switch(formField.type) {
                case 'select-multiple':   
                    const values = value.split(',');
                    Array.from(formField.options).forEach(option => {
                        option.selected = values.includes(option.value);
                    });
                    break;
                case 'select':   
                    formField.value = value;
                    break;
                default:
                    formField.value = value;
                    break;
            }
        }

        modal.style.display = 'block';
        document.body.style.overflow = 'hidden';
    }

    // Event listeners
    openModalBtn.addEventListener('click', openModal);
    closeModalBtn.addEventListener('click', closeModal);
    cancelBtn.addEventListener('click', closeModal);
    resetBtn.addEventListener('click', async function(event){
            event.preventDefault();
            form.reset();
            await onSubmit(form);
            closeModal();
    });
    form.addEventListener('submit', async function(event){
            event.preventDefault();
            await onSubmit(form);
            closeModal();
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
    const closeModalBtn = modal.querySelector(".close-modal");
    const cancelBtn = modal.querySelector("#cancelEditTaskBtn");
    const form = document.getElementById(formId);

    // Subtask elements
    const addSubtaskBtn = document.getElementById(editAddSubtaskBtnId);
    const subtasksList = document.getElementById(editSubtasksListId);
    let subtaskCounter = 0;

    // Open modal and populate with task data
    function openModal(taskData) {
        // Populate form fields
        document.getElementById("editTaskId").value = taskData._id;
        document.getElementById("editTaskTitle").value = taskData.title || "";
        document.getElementById("editTaskDescription").value =
            taskData.description || "";
        document.getElementById("editTaskPriority").value =
            taskData.priority || 0;

        // Format date for input[type="date"]
        if (taskData.dueDate) {
            const date = new Date(taskData.dueDate);
            const formattedDate = date.toISOString().split("T")[0];
            document.getElementById("editDueDate").value = formattedDate;
        } else {
            document.getElementById("editDueDate").value = "";
        }

        modal.style.display = 'block';
        document.body.style.overflow = 'hidden';
        if (onOpen && typeof onOpen === 'function') {
            onOpen(taskData, modal); // Execute onOpen callback, passing taskData and modal element
        }
    }

    // Close modal and reset form
    function closeModal() {
        modal.style.display = "none";
        document.body.style.overflow = "auto";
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

        const subtaskItem = document.createElement("div");
        subtaskItem.className = "subtask-item";
        subtaskItem.setAttribute("data-subtask-id", subtaskId);

        subtaskItem.innerHTML = `
            <input
                type="text"
                name="subtask-title-${subtaskId}"
                class="form-control subtask-title"
                placeholder="Enter subtask title"
            >
            <textarea
                name="subtask-desc-${subtaskId}"
                class="form-control subtask-description"
                placeholder="Enter subtask description"
                rows="2"
            ></textarea>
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
        subtaskItems.forEach((item) => {
            const subtaskTitle = item.querySelector(".subtask-title");
            const subtaskDescription = item.querySelector(
                ".subtask-description"
            );
            if (subtaskTitle && subtaskTitle.value.trim() !== "") {
                subtasks.push({
                    title: subtaskTitle.value.trim(),
                    description: subtaskDescription
                        ? subtaskDescription.value.trim()
                        : "",
                });
            }
        });
        return subtasks;
    }

    // Event listeners
    closeModalBtn.addEventListener("click", closeModal);
    cancelBtn.addEventListener("click", closeModal);

    window.addEventListener("click", function (event) {
        if (event.target === modal) {
            closeModal();
        }
    });

    if (addSubtaskBtn) {
        addSubtaskBtn.addEventListener("click", addSubtask);
    }

    // Form submission
    form.addEventListener("submit", async function (event) {
        event.preventDefault();

        const subtasks = getSubtasks();
        if (subtasks.length > 0) {
            console.log("Subtasks:", subtasks);
        }

        await onSubmit(form, subtasks);
        closeModal();
    });

    // Set minimum date for due date picker to today
    const dueDateInput = document.getElementById("editDueDate");
    if (dueDateInput) {
        const today = new Date().toISOString().split("T")[0];
        dueDateInput.setAttribute("min", today);
    }

    return {
        open: openModal,
        close: closeModal,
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
    const closeModalBtn = modal.querySelector(".close-modal");
    const cancelBtn = document.getElementById("cancelDeleteBtn");
    const confirmBtn = document.getElementById("confirmDeleteBtn");
    const taskTitleElement = document.getElementById("deleteTaskTitle");

    let currentTaskId = null;

    // Open modal with task info
    function openModal(taskId, taskTitle) {
        currentTaskId = taskId;
        taskTitleElement.textContent = `"${taskTitle}"`;
        modal.style.display = "block";
        document.body.style.overflow = "hidden";
    }

    // Close modal
    function closeModal() {
        modal.style.display = "none";
        document.body.style.overflow = "auto";
        currentTaskId = null;
        taskTitleElement.textContent = "";
    }

    // Event listeners
    closeModalBtn.addEventListener("click", closeModal);
    cancelBtn.addEventListener("click", closeModal);

    confirmBtn.addEventListener("click", async function () {
        if (currentTaskId) {
            await onConfirm(currentTaskId);
            closeModal();
        }
    });

    window.addEventListener("click", function (event) {
        if (event.target === modal) {
            closeModal();
        }
    });

    return {
        open: openModal,
        close: closeModal,
    };
}
