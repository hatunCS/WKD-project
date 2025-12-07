// personal-taskboard.js - Client-side JavaScript for the personal task board

import { initializeDragAndDrop } from "./modules/drag-drop.js";
import {
    initializeModal,
    initializeEditModal,
    initializeDeleteConfirmationModal,
    initializeFilterButton,
} from "./modules/modal-manager.js";
import {
    createTask,
    getTask,
    updateTask,
    updateTaskStatus,
    deleteTask,
} from "./modules/task-api.js";

document.addEventListener("DOMContentLoaded", function () {
    // Get user ID from page data attribute
    const userId = document.body.dataset.userId;

    // Initialize add task modal with personal-specific form submission
    initializeModal({
        modalId: "addTaskModal",
        openBtnId: "addTaskBtn",
        formId: "addTaskForm",
        cancelBtnId: "cancelTaskBtn",
        addSubtaskBtnId: "addSubtaskBtn", // Added
        subtasksListId: "subtasksList",   // Added
        onSubmit: async (form, subtasks, appliances) => { // Modified: Added 'appliances' parameter
            // Step 1: Create the Parent Task
            const parentTaskData = {
                title: document.getElementById("taskTitle").value,
                description: document.getElementById("taskDescription").value,
                priority: parseInt(
                    document.getElementById("taskPriority").value
                ),
                dueDate: document.getElementById("dueDate").value || null,
                status: 1, // "To Do"
                createdBy: userId,
                assignedTo: userId,
                // Note: isSubtask and parentTaskId are not set here
            };

            try {
                // Send the request to create the parent task
                const parentResult = await createTask(parentTaskData);

                // Check if the parent task was created successfully and we have its ID
                if (parentResult.success && parentResult.task._id) {
                    const parentTaskId = parentResult.task._id;

                    // Step 2: Check if there are any subtasks to create
                    if (subtasks && subtasks.length > 0) {
                        // Step 3: Loop through subtasks and create each one
                        const subtaskPromises = subtasks.map((subtask) => {
                            const subtaskData = {
                                title: subtask.title,
                                description: subtask.description,
                                parentTaskId: parentTaskId,
                                isSubtask: true,
                                status: 1,
                                assignedTo: userId,
                                createdBy: userId,
                                dueDate: parentTaskData.dueDate,
                                priority: parentTaskData.priority,
                            };
                            // Return the promise from the createTask call
                            return createTask(subtaskData);
                        });

                        // Wait for all subtask creation promises to resolve
                        await Promise.all(subtaskPromises);
                    }

                    // Step 4: All done, reload the page
                    location.reload();
                } else {
                    // Handle the case where the parent task creation failed
                    alert(
                        "Error creating the main task: " + parentResult.message
                    );
                }
            } catch (error) {
                // Handle network or other unexpected errors
                alert("An error occurred: " + error.message);
            }
        },
    });

    // Initialize edit task modal
    const editModal = initializeEditModal({
        modalId: "editTaskModal",
        formId: "editTaskForm",
        onSubmit: async (form, subtasks) => {
            const taskId = document.getElementById("editTaskId").value;
            const updateData = {
                title: document.getElementById("editTaskTitle").value,
                description: document.getElementById("editTaskDescription")
                    .value,
                priority: parseInt(
                    document.getElementById("editTaskPriority").value
                ),
                dueDate: document.getElementById("editDueDate").value || null,
            };

            try {
                const result = await updateTask(taskId, updateData);

                if (result.success) {
                    location.reload();
                } else {
                    alert("Error updating task: " + result.message);
                }
            } catch (error) {
                alert("Network error: " + error.message);
            }
        },
    });

    // Initialize delete confirmation modal
    const deleteModal = initializeDeleteConfirmationModal({
        modalId: "deleteTaskModal",
        onConfirm: async (taskId) => {
            try {
                const result = await deleteTask(taskId);

                if (result.success) {
                    location.reload();
                } else {
                    alert("Error deleting task: " + result.message);
                }
            } catch (error) {
                alert("Network error: " + error.message);
            }
        },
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

    // Initialize drag and drop with personal-specific drop handler
    initializeDragAndDrop(async (taskId, oldStatus, newStatus) => {
        try {
            const result = await updateTaskStatus(taskId, newStatus);

            if (!result.success) {
                alert("Error updating task: " + result.message);
                return false; // Signal to revert the move
            }

            return true; // Signal success
        } catch (error) {
            alert("Network error: " + error.message);
            return false; // Signal to revert the move
        }
    });

    // Setup edit and delete button handlers for all task cards
    function setupTaskCardActions() {
        // Edit button handlers
        const editButtons = document.querySelectorAll(".btn-edit-task");
        editButtons.forEach((button) => {
            button.addEventListener("click", async (e) => {
                e.stopPropagation(); // Prevent drag from triggering
                const taskId = button.getAttribute("data-task-id");

                try {
                    const result = await getTask(taskId);

                    if (result.success) {
                        editModal.open(result.task);
                    } else {
                        alert("Error fetching task: " + result.message);
                    }
                } catch (error) {
                    alert("Network error: " + error.message);
                }
            });
        });

        // Delete button handlers
        const deleteButtons = document.querySelectorAll(".btn-delete-task");
        deleteButtons.forEach((button) => {
            button.addEventListener("click", (e) => {
                e.stopPropagation(); // Prevent drag from triggering
                const taskId = button.getAttribute("data-task-id");
                const taskCard = button.closest(".task-card");
                const taskTitle =
                    taskCard.querySelector(".task-title").textContent;

                deleteModal.open(taskId, taskTitle);
            });
        });
    }

    // Initialize task card actions
    setupTaskCardActions();
});
