document.addEventListener('DOMContentLoaded', function() {
// Open 'Add Task' Modal for general taskboard
    const addTaskBtn = document.getElementById('addTaskBtn');
    if (addTaskBtn) {
        addTaskBtn.addEventListener('click', () => {
            const modal = document.getElementById('addTaskModal');
            if (modal) {
                modal.style.display = 'flex';
            }
        });
    }
    
// Open 'Filter Task' Modal for general taskboard
    const filterTaskBtn = document.getElementById('filterTaskBtn');
    if (filterTaskBtn) {
        filterTaskBtn.addEventListener('click', () => {
            const modal = document.getElementById('filterTaskModal');
            if (modal) {
                modal.style.display = 'flex';
            }
        });
    }

//TODO: 'Add Household Task' Modal
//TODO: 'Filter Household Tasks' Modal
    
// Close Any Modal
    document.addEventListener('click', (e) => {
        if (e.target.classList.contains('close-btn')) {
            const modal = e.target.closest('.modal-overlay');
            if (modal) {
                modal.style.display = 'none';
            }
        }
    });

//TODO: Include close any modal when clicking outside of modal box
});