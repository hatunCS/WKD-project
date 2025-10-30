document.addEventListener('DOMContentLoaded', function () {

    // Only run on taskboard page
    if (!document.getElementById('task-board')) return;

    const columns = document.querySelectorAll(".column");

    setupDragAndDrop(columns);

    // FIX SOON: Function to create a task card HTML element
    function createTaskCard(task) {
        const card = document.createElement('div');
        card.className = 'task-card';
        card.dataset.taskId = task.id;

        // TODO: Frontend - build this HTML structure based on taskcard.ejs
        card.innerHTML = `
            <h3>${task.title || 'Untitled Task'}</h3>
            <p>${task.description || 'No description'}</p>
            <span class="assignee">${task.assignee || 'Unassigned'}</span>
        `;

        return card;
    }

    // FIX SOON: Function to add task card to appropriate column
    function addTaskToColumn(task, status) {
        const columns = document.querySelectorAll('.column');
        let targetColumn;

        // Find the right column based on status
        if (status === 'todo' || status === 'Next Up') {
            targetColumn = columns[0]; // First column
        } else if (status === 'inprogress' || status === 'In Process') {
            targetColumn = columns[1]; // Second column
        } else if (status === 'done' || status === 'Pending Review') {
            targetColumn = columns[2]; // Third column
        }

        if (targetColumn) {
            const taskCard = createTaskCard(task);
            targetColumn.appendChild(taskCard);
        }
    }

    // Handle 'Add Task' Form Submission
    const addTaskForm = document.getElementById('addTaskForm');
    if (addTaskForm) {
        addTaskForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            // Get form data
            const taskData = {
                // Do we need unique IDs for tasks?
                title: document.getElementById('taskTitle').value,
                description: document.getElementById('taskDescription').value,
                assignee: document.getElementById('taskAssignee').value,
                status: document.getElementById('taskStatus').value
            };

            // Add task to the board
            addTaskToColumn(taskData, taskData.status);

            // Close modal and reset form
            const modal = document.getElementById('addTaskModal');
            if (modal) {
                modal.style.display = 'none';
            }
            addTaskForm.reset();

            // TODO: API Endpionts
            // TODO: Tie into database
            //TODO: Add 'Add Household Task' handling
            //TODO: Function to load all tasks for a household
            //TODO: Function to laod all tasks for a user
        });
    }


    // setup collapsable columns
    columns.forEach(column => {
        if (!column || column?.dataset?.collapsible !== 'true') return;

        // the user should be able to collapse the column by clicking the column header
        const headerText = column.querySelector('.header');
        headerText.addEventListener('click', function () {
            toggleCollapsed(column);
        });
    });
});

function toggleCollapsed(column, forceAction = null) {
    if (column.classList.contains('collapsed') || forceAction === 'open') {
        column.classList.remove('collapsed');
        column.querySelector('.task-container').classList.remove('hidden');
    } else if (!column.classList.contains('collapsed') || forceAction === 'close') {
        column.classList.add('collapsed');
        column.querySelector('.task-container').classList.add('hidden');
    }
}

// Code copied and adapted from https://developer.mozilla.org/en-US/docs/Web/API/HTML_Drag_and_Drop_API/Kanban_board
// Keep setup code in a function so it can be called on page load as well as if we reload the task board to reset the eventListeners
function setupDragAndDrop(columns) {
    columns.forEach((column) => {
        column.addEventListener("dragover", (event) => {
            if (event.dataTransfer.types.includes("task")) {
                event.preventDefault();
            }
        });
    });

    // Set up drag events for each task card. Add a special id to the dragged task for easy lookup later
    const tasks = document.querySelectorAll(".task-card");
    tasks.forEach((task) => {
        task.addEventListener("dragstart", (event) => {
            task.id = "dragged-task";
            event.dataTransfer.effectAllowed = "move";
            // Custom type to identify a task drag
            event.dataTransfer.setData("task", "");
        });

        task.addEventListener("dragend", (event) => {
            task.removeAttribute("id");
        });
    });

    function makePlaceholder(draggedTask) {
        const placeholder = document.createElement("div");
        placeholder.classList.add("placeholder");
        placeholder.style.height = `${draggedTask.offsetHeight}px`;
        return placeholder;
    }
    function movePlaceholder(event) {
        const column = event.currentTarget;
        const draggedTask = document.getElementById("dragged-task");

        // force open the column when dragging over it
        toggleCollapsed(column, 'open');

        const tasks = column.children[1];
        const existingPlaceholder = column.querySelector(".placeholder");
        if (existingPlaceholder) {
            const placeholderRect = existingPlaceholder.getBoundingClientRect();
            if (
                placeholderRect.top <= event.clientY &&
                placeholderRect.bottom >= event.clientY
            ) {
                return;
            }
        }
        for (const task of tasks.children) {
            if (task.getBoundingClientRect().bottom >= event.clientY) {
                if (task === existingPlaceholder) return;
                existingPlaceholder?.remove();
                if (task === draggedTask || task.previousElementSibling === draggedTask)
                    return;
                tasks.insertBefore(
                    existingPlaceholder ?? makePlaceholder(draggedTask),
                    task,
                );
                return;
            }
        }
        existingPlaceholder?.remove();
        if (tasks.lastElementChild === draggedTask) return;
        tasks.append(existingPlaceholder ?? makePlaceholder(draggedTask));
    }
    
    columns.forEach((column) => {
        column.addEventListener("dragover", movePlaceholder);
        column.addEventListener("dragleave", (event) => {
            // If we are moving into a child element,
            // we aren't actually leaving the column
            if (column.contains(event.relatedTarget)) return;
            const placeholder = column.querySelector(".placeholder");
            placeholder?.remove();
        });
        column.addEventListener("drop", async (event) => {
            event.preventDefault();
            let draggedTask = document.getElementById("dragged-task");
            if (!draggedTask) return;

            const placeholder = column.querySelector(".placeholder");
            if (!placeholder) return;

            // TODO: ensure that tasks that would use a resource already reserved by a task in progress or in review cannot also be moved to in progress

            // ensure that tasks that would use a resource already reserved by a task in progress or in review cannot also be moved to in progress
            if (draggedTask.dataset.taskStatus === "completed") {
                alert("Task is completed! Cannot move task.");
                return placeholder.remove();
            }

            // clean up the placeholder and move the task before making the backend call to make the app feel quicker
            draggedTask.remove();
            draggedTask = column.children[1].insertBefore(draggedTask, placeholder);
            placeholder.remove();

            // Make backend call to update task status
            const response = await fetch(
                `/api/tasks/${draggedTask.dataset.taskId}`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({ status: column.dataset.status })
                }
            ).then(response => response.text());

            if (!response || !response.success) {
                // TODO: make this error message nicer
                alert('Could not change task status, please try again later.')

                // undo the move in the UI since the backend didn't make any change
                const previousColumn = Array.from(columns).find(column => column.dataset.status === draggedTask.dataset.taskStatus);
                if (!previousColumn) return;
                previousColumn.appendChild(draggedTask);
            }
        });
    });
}