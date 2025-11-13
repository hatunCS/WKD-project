// drag-drop.js - Shared drag and drop functionality for Kanban boards

/**
 * Initializes drag and drop functionality for a Kanban board
 * @param {Function} onDrop - Callback function when a task is dropped, receives (taskId, oldStatus, newStatus)
 * @returns {Object} - Object with cleanup function
 */
export function initializeDragAndDrop(onDrop) {
    const columns = document.querySelectorAll('.column-content');
    const taskCards = document.querySelectorAll('.task-card');

    // setup collapsible columns
    function toggleColumnCollapse(column) {
        column.classList.toggle('collapsed');
        const taskContainer = column.querySelector('.column-content');
        taskContainer.classList.toggle('hidden');
    }
    
    const collapsibleColumns = document.querySelectorAll('.board-column.collapsible');
    // add collapse toggle click handlers
    collapsibleColumns.forEach(column => {
        const header = column.querySelector('.column-header');
        header.addEventListener('click', () => toggleColumnCollapse(column));
    });

    let draggedElement = null;

    // Drag event handlers
    function handleDragStart(e) {
        draggedElement = this;
        this.classList.add('dragging');
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/html', this.innerHTML);
    }

    function handleDragEnd(e) {
        this.classList.remove('dragging');
    }

    function handleDragOver(e) {
        if (e.preventDefault) {
            e.preventDefault();
        }
        e.dataTransfer.dropEffect = 'move';
        return false;
    }

    function handleDragEnter(e) {
        this.classList.add('drag-over');
    }

    function handleDragLeave(e) {
        if (e.target.classList.contains('column-content')) {
            this.classList.remove('drag-over');
        }
    }

    async function handleDrop(e) {
        if (e.stopPropagation) {
            e.stopPropagation();
        }

        e.preventDefault();
        this.classList.remove('drag-over');

        if (draggedElement && draggedElement !== this) {
            // Get the new status from the column
            const newStatus = parseInt(this.getAttribute('data-status'));
            const taskId = draggedElement.getAttribute('data-task-id');
            const oldStatus = parseInt(draggedElement.getAttribute('data-status'));

            // Move the card visually
            this.appendChild(draggedElement);
            draggedElement.setAttribute('data-status', newStatus);

            // Update task counts
            updateTaskCounts();

            // Call the provided callback with task info
            const success = await onDrop(taskId, oldStatus, newStatus);

            if (!success) {
                // Revert the move if callback indicates failure
                const oldColumn = document.querySelector(`.column-content[data-status="${oldStatus}"]`);
                if (oldColumn) {
                    oldColumn.appendChild(draggedElement);
                    draggedElement.setAttribute('data-status', oldStatus);
                    updateTaskCounts();
                }
            }
        }

        return false;
    }

    // Make task cards draggable
    taskCards.forEach(card => {
        card.addEventListener('dragstart', handleDragStart);
        card.addEventListener('dragend', handleDragEnd);
    });

    // Make columns drop zones
    columns.forEach(column => {
        column.addEventListener('dragover', handleDragOver);
        column.addEventListener('drop', handleDrop);
        column.addEventListener('dragenter', handleDragEnter);
        column.addEventListener('dragleave', handleDragLeave);
    });

    // Return cleanup function
    return {
        cleanup: () => {
            taskCards.forEach(card => {
                card.removeEventListener('dragstart', handleDragStart);
                card.removeEventListener('dragend', handleDragEnd);
            });
            columns.forEach(column => {
                column.removeEventListener('dragover', handleDragOver);
                column.removeEventListener('drop', handleDrop);
                column.removeEventListener('dragenter', handleDragEnter);
                column.removeEventListener('dragleave', handleDragLeave);
            });
        }
    };
}

/**
 * Updates the task count badges for all columns
 */
export function updateTaskCounts() {
    const columns = document.querySelectorAll('.column-content');
    columns.forEach(column => {
        const status = column.getAttribute('data-status');
        const taskCount = column.querySelectorAll('.task-card').length;
        const countBadge = column.parentElement.querySelector('.task-count');
        if (countBadge) {
            countBadge.textContent = taskCount;
        }
    });
}
