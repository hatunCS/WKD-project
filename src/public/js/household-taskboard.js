// test-board.js - Client-side JavaScript for the task board

document.addEventListener('DOMContentLoaded', function() {
    // Modal elements
    const addTaskModal = document.getElementById('addTaskModal');
    const addTaskBtn = document.getElementById('addTaskBtn');
    const closeModalBtn = document.querySelector('.close-modal');
    const cancelTaskBtn = document.getElementById('cancelTaskBtn');
    const addTaskForm = document.getElementById('addTaskForm');
    
    // Subtask elements
    const addSubtaskBtn = document.getElementById('addSubtaskBtn');
    const subtasksList = document.getElementById('subtasksList');
    let subtaskCounter = 0;

    // Get household ID from page (you'll need to add this to your EJS template)
    const householdId = 'household001'; // Hardcoded for now, should come from session/auth

    // Open modal when "Add Task" button is clicked
    addTaskBtn.addEventListener('click', function() {
        addTaskModal.style.display = 'block';
        document.body.style.overflow = 'hidden'; // Prevent background scrolling
    });

    // Close modal when X is clicked
    closeModalBtn.addEventListener('click', function() {
        closeModal();
    });

    // Close modal when Cancel button is clicked
    cancelTaskBtn.addEventListener('click', function() {
        closeModal();
    });

    // Close modal when clicking outside of modal content
    window.addEventListener('click', function(event) {
        if (event.target === addTaskModal) {
            closeModal();
        }
    });

    // Function to close modal and reset form
    function closeModal() {
        addTaskModal.style.display = 'none';
        document.body.style.overflow = 'auto'; // Re-enable scrolling
        addTaskForm.reset();
        // Clear all subtasks
        subtasksList.innerHTML = '';
        subtaskCounter = 0;
    }

    // Add subtask functionality
    addSubtaskBtn.addEventListener('click', function() {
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
        
        subtasksList.appendChild(subtaskItem);
        
        // Focus on the new subtask input
        document.getElementById(subtaskId).focus();
        
        // Add event listener to remove button
        const removeBtn = subtaskItem.querySelector('.btn-remove-subtask');
        removeBtn.addEventListener('click', function() {
            subtaskItem.remove();
        });
    });

    // Form submission - Create new task
    addTaskForm.addEventListener('submit', async function(event) {
        event.preventDefault();
        
        // Get form data
        const formData = {
            title: document.getElementById('taskTitle').value,
            description: document.getElementById('taskDescription').value,
            priority: parseInt(document.getElementById('taskPriority').value),
            assignedTo: document.getElementById('assignedMember').value || null,
            dueDate: document.getElementById('dueDate').value || null,
            status: 1, // Default to "To Do"
            householdId: householdId,
            createdBy: 'user001' // Hardcoded for now, should come from session/auth
        };
        
        // Get all subtasks
        const subtaskInputs = document.querySelectorAll('.subtask-input');
        const subtasks = [];
        subtaskInputs.forEach(input => {
            if (input.value.trim() !== '') {
                subtasks.push(input.value.trim());
            }
        });
        
        // For now, we'll just log subtasks (subtask functionality to be implemented later)
        if (subtasks.length > 0) {
            console.log('Subtasks:', subtasks);
        }
        
        try {
            // Make POST request to create task
            const response = await fetch('/api/tasks', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(formData)
            });
            
            const result = await response.json();
            
            if (result.success) {
                // Reload the page to show new task
                location.reload();
            } else {
                alert('Error creating task: ' + result.message);
            }
        } catch (error) {
            alert('Network error: ' + error.message);
        }
        
        closeModal();
    });

    // Filter button (placeholder)
    const filterTaskBtn = document.getElementById('filterTaskBtn');
    filterTaskBtn.addEventListener('click', function() {
        console.log('Filter button clicked - functionality to be implemented');
        alert('Filter functionality coming soon!');
    });

    // Set minimum date for due date picker to today
    const dueDateInput = document.getElementById('dueDate');
    const today = new Date().toISOString().split('T')[0];
    dueDateInput.setAttribute('min', today);

    // ============================================
    // DRAG AND DROP FUNCTIONALITY
    // ============================================
    
    const columns = document.querySelectorAll('.column-content');
    const taskCards = document.querySelectorAll('.task-card');
    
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
    
    let draggedElement = null;
    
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
            
            // Update task status in backend
            try {
                const response = await fetch(`/api/tasks/${taskId}`, {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({ status: newStatus })
                });
                
                const result = await response.json();
                
                if (!result.success) {
                    // If update failed, move card back
                    alert('Error updating task: ' + result.message);
                    // Revert the move
                    const oldColumn = document.querySelector(`.column-content[data-status="${oldStatus}"]`);
                    if (oldColumn) {
                        oldColumn.appendChild(draggedElement);
                        draggedElement.setAttribute('data-status', oldStatus);
                        updateTaskCounts();
                    }
                }
            } catch (error) {
                alert('Network error: ' + error.message);
                // Revert the move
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
    
    // Update task count badges
    function updateTaskCounts() {
        columns.forEach(column => {
            const status = column.getAttribute('data-status');
            const taskCount = column.querySelectorAll('.task-card').length;
            const countBadge = column.parentElement.querySelector('.task-count');
            if (countBadge) {
                countBadge.textContent = taskCount;
            }
        });
    }
});
