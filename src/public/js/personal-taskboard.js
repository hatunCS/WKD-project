document.addEventListener('DOMContentLoaded', function () {

    // Only run on taskboard page
    if (!document.getElementById('task-board')) return;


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
    const columns = document.querySelectorAll(".column");
    function toggleCollapsed(column) {
        if (column.classList.contains('collapsed')) {
            column.classList.remove('collapsed');
            column.querySelector('.task-container').classList.remove('hidden');
        } else {
            column.classList.add('collapsed');
            column.querySelector('.task-container').classList.add('hidden');
        }
    }
    columns.forEach(column => {
        if (!column || column?.dataset?.collapsible !== 'true') return;

        // collapsed by default
        toggleCollapsed(column);

        // the user should be able to collapse the column by clicking the column header
        const headerText = column.querySelector('.header');
        headerText.addEventListener('click', function () {
            toggleCollapsed(column);
        });
    });
});