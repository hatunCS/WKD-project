// household-taskboard.js - Client-side JavaScript for the household task board
console.log('household-taskboard.js file loaded');

import { initializeDragAndDrop } from './modules/drag-drop.js';
import { initializeModal, initializeEditModal, initializeDeleteConfirmationModal, initializeFilterButton } from './modules/modal-manager.js';
import { createTask, getTask, updateTask, updateTaskStatus, deleteTask } from './modules/task-api.js';

document.addEventListener('DOMContentLoaded', async function() {
    try {
        console.log('Household taskboard script loaded');
        // Get household ID from page data attribute
        const householdId = document.body.dataset.householdId;
        const userId = document.body.dataset.userId; // Assuming userId is still needed for assignedTo or createdBy
        let householdAppliances = []; // To store fetched appliances

        // Function to fetch appliances
        async function fetchAppliances(currentHouseholdId) {
            console.log('Fetching appliances for householdId:', currentHouseholdId);
            if (!currentHouseholdId) {
                console.log('No householdId provided, skipping appliance fetch.');
                return [];
            }
            try {
                const response = await fetch(`/household/${currentHouseholdId}/appliances`);
                console.log('Appliance fetch response:', response);
                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }
                const data = await response.json();
                console.log('Appliances fetched data:', data);
                if (data.success) {
                    return data.appliances;
                }
                return [];
            } catch (error) {
                console.error('Error fetching appliances:', error);
                return [];
            }
        }

        // Function to populate appliance dropdowns
        function populateApplianceDropdown(dropdownElement, appliances, selectedApplianceId = null) {
            console.log('Populating appliance dropdown with appliances:', appliances, 'and selectedApplianceId:', selectedApplianceId);
            dropdownElement.innerHTML = '<option value="" selected>No Appliance</option>'; // Default option
            appliances.forEach(appliance => {
                const option = document.createElement('option');
                option.value = appliance._id; // Assuming appliance has an _id
                option.textContent = appliance.name;
                if (selectedApplianceId && appliance._id.toString() === selectedApplianceId.toString()) {
                    option.selected = true;
                }
                console.log('Adding appliance option:', appliance.name, 'with value:', appliance._id);
                dropdownElement.appendChild(option);
            });
        }

        // Fetch appliances on page load
        if (householdId) {
            householdAppliances = await fetchAppliances(householdId);
            console.log('Household Appliances after fetch:', householdAppliances);
        }

        // Handle household selector change
        const householdSelector = document.getElementById('household-selector');
        if (householdSelector) {
            householdSelector.addEventListener('change', function(event) {
                const selectedHouseholdId = event.target.value;
                if (selectedHouseholdId) {
                    window.location.href = `/household-taskboard?householdId=${selectedHouseholdId}`;
                }
            });
        }

        console.log('Initializing modal for addHouseholdTaskModal');
        // Initialize add task modal with household-specific form submission
        initializeModal({
            modalId: 'addHouseholdTaskModal',
            openBtnId: 'addTaskBtn',
            formId: 'addHouseholdTaskForm',
            cancelBtnId: 'cancelHouseholdTaskBtn',
            subtasksListId: 'householdSubtasksList', // Specify correct ID for subtasks list
            addSubtaskBtnId: 'householdAddSubtaskBtn', // Specify correct ID for add subtask button
            onOpen: (modal) => {
                console.log('onOpen for addHouseholdTaskModal called. Modal element:', modal);
                const applianceDropdown = modal.querySelector('#applianceSelect');
                console.log('Result of querySelector for #applianceSelect:', applianceDropdown);
                if (applianceDropdown) {
                    populateApplianceDropdown(applianceDropdown, householdAppliances);
                } else {
                    console.warn('Appliance dropdown (#applianceSelect) not found in addHouseholdTaskModal.');
                }
            },
            onSubmit: async (form, subtasks) => {
                alert('Creating household task...');
                console.log('Household task form submitted');
                // Get form data for the main task
                const mainTaskData = {
                    title: document.getElementById('householdTaskTitle').value,
                    description: document.getElementById('householdTaskDescription').value,
                    priority: parseInt(document.getElementById('householdTaskPriority').value),
                    dueDate: document.getElementById('householdDueDate').value || null,
                    status: 1, // Default to "To Do"
                    createdBy: userId, // Assuming task creator is the logged-in user
                    assignedTo: document.getElementById('householdAssignedTo').value || null, // Get assignedTo from dropdown
                    householdId: householdId, // Assign to the household
                    applianceId: document.getElementById('applianceSelect').value || null // Get selected appliance
                };

                try {
                    // Step 1: Create the Main Household Task
                    const mainTaskResult = await createTask(mainTaskData);

                    if (mainTaskResult.success && mainTaskResult.task._id) {
                        const mainTaskId = mainTaskResult.task._id;

                        // Step 2: Create Appliance Subtasks if any
                        if (appliances && appliances.length > 0) {
                            const appliancePromises = appliances.map(appliance => {
                                                            const applianceTaskData = {
                                                                title: appliance.name,
                                                                description: appliance.notes,
                                                                linkedResource: appliance.name,
                                                                applianceRequired: appliance.name,
                                                                isSubtask: true,
                                                                parentTaskId: mainTaskId,
                                                                status: 0, // Default status for appliance subtask
                                                                category: 0, // Default category for appliance subtask
                                                                lockedBy: {
                                                                    taskId: mainTaskId, // Locked by the main task
                                                                    userId: userId,      // Locked by the user who created it
                                                                    lockedAt: new Date() // Current timestamp
                                                                },
                                                                createdBy: userId,
                                                                assignedTo: mainTaskData.assignedTo,
                                                                dueDate: mainTaskData.dueDate,
                                                                priority: mainTaskData.priority,
                                                                householdId: householdId
                                                            };                                return createTask(applianceTaskData);
                            });

                            // Wait for all appliance subtasks to be created
                            await Promise.all(appliancePromises);
                        }

                        // Step 3: All done, reload the page
                        location.reload();
                    }
                    else {
                        alert('Error creating main household task: ' + mainTaskResult.message);
                    }
                }
                catch (error) {
                    alert('An error occurred: ' + error.message);
                }
            }
        });

        // Initialize add appliance modal
        initializeModal({
            modalId: 'addApplianceModal',
            openBtnId: 'addApplianceBtn',
            formId: 'addApplianceForm',
            cancelBtnId: 'cancelApplianceBtn',
            onSubmit: async (form) => {
                console.log('Add Appliance form submitted');
                const applianceName = document.getElementById('applianceName').value;

                if (!applianceName) {
                    alert('Appliance name cannot be empty.');
                    return;
                }

                try {
                    const response = await fetch(`/household/${householdId}/appliances`, {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                        },
                        body: JSON.stringify({ applianceName }),
                    });

                    const result = await response.json();

                    if (result.success) {
                        alert('Appliance added successfully!');
                        location.reload(); // Reload to see the new appliance
                    } else {
                        alert('Error adding appliance: ' + result.message);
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
            onOpen: (task, modal) => {
                // Set assignedTo dropdown for edit modal
                const editAssignedToSelect = modal.querySelector('#editAssignedTo');
                if (editAssignedToSelect && task.assignedTo) {
                    editAssignedToSelect.value = task.assignedTo;
                }
                else if (editAssignedToSelect) {
                    editAssignedToSelect.value = ''; // Set to unassigned if no assignee
                }

                // Populate and pre-select appliance dropdown
                const applianceDropdown = modal.querySelector('#editApplianceSelect');
                if (applianceDropdown) {
                    populateApplianceDropdown(applianceDropdown, householdAppliances, task.applianceLockId);
                }
            },
            onSubmit: async (form, subtasks) => {
                const taskId = document.getElementById('editTaskId').value;
                const updateData = {
                    title: document.getElementById('editTaskTitle').value,
                    description: document.getElementById('editTaskDescription').value,
                    priority: parseInt(document.getElementById('editTaskPriority').value),
                    dueDate: document.getElementById('editDueDate').value || null,
                    assignedTo: document.getElementById('editAssignedTo').value || null, // Get assignedTo from dropdown
                    applianceId: document.getElementById('editApplianceSelect').value || null // Get selected appliance
                };

                try {
                    const result = await updateTask(taskId, updateData);

                    if (result.success) {
                        location.reload();
                    }
                    else {
                        alert('Error updating task: ' + result.message);
                    }
                }
                catch (error) {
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
                    }
                    else {
                        alert('Error deleting task: ' + result.message);
                    }
                }
                catch (error) {
                    alert('Network error: ' + error.message);
                }
            }
        });

        // Initialize filter button
        initializeFilterButton({
            modalId: "filterTaskModal",
            formId: "filterTaskForm",
            openBtnId: "filterTasksBtn",
            onSubmit: async (form) => {
                const rawFormData = new FormData(form);

                // custom logic to build query string required because of the multi-select inputs
                const formData = {
                    ...Object.fromEntries(rawFormData.entries()),
                    taskStatus: rawFormData.getAll("taskStatus"),
                    taskPriority: rawFormData.getAll("taskPriority"),
                }

                const baseurl = window.location.origin + window.location.pathname;
                const queryParams = new URLSearchParams();

            for (const [key, value] of Object.entries(formData)) {
                if (value instanceof Array) {
                    const values = value.filter(v => v !== "");
                    if (values.length > 0) {
                        queryParams.append(key, values.join(","));
                    }
                }else if (value) {
                    queryParams.set(key, value);
                }
            }

            window.location.href = baseurl + "?" + queryParams.toString();
        },
    });

        // Initialize drag and drop with household-specific drop handler
        initializeDragAndDrop(async (taskId, oldStatus, newStatus) => {
            try {
                const result = await updateTaskStatus(taskId, newStatus);

                if (!result.success) {
                    alert('Error updating task: ' + result.message);
                    return false; // Signal to revert the move
                }

                return true; // Signal success
            }
            catch (error) {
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
                        }
                        else {
                            alert('Error fetching task: ' + result.message);
                        }
                    }
                    catch (error) {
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
    }
    catch (error) {
        alert('Error in household-taskboard.js: ' + error.message);
    }
});