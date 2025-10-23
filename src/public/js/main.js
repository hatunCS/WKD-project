// CS330 Team Project - Client-side JavaScript

document.addEventListener('DOMContentLoaded', function() {
    console.log('🚀 CS330 WKD Inc. - Development Mode');

    // Add development indicator if in development
    if (window.location.hostname === 'localhost') {
        const devIndicator = document.createElement('div');
        devIndicator.className = 'dev-indicator';
        devIndicator.textContent = '🔧 DEV MODE';
        document.body.appendChild(devIndicator);
    }

    // Basic form validation placeholder
    const forms = document.querySelectorAll('form');
    forms.forEach(form => {
        form.addEventListener('submit', function(e) {
            // Basic validation will be enhanced in development
            console.log('Form submitted:', form.id || 'unnamed form');
        });
    });

     // Open 'Add Task' Modal
    const addTaskBtn = document.getElementById('addTaskBtn');
    if (addTaskBtn) {
        addTaskBtn.addEventListener('click', () => {
            const modal = document.getElementById('addTaskModal');
            if (modal) {
                modal.style.display = 'flex';
            }
        });
    }
    
// Open 'Filter Task' Modal
    const filterTaskBtn = document.getElementById('filterTaskBtn');
    if (filterTaskBtn) {
        filterTaskBtn.addEventListener('click', () => {
            const modal = document.getElementById('filterTaskModal');
            if (modal) {
                modal.style.display = 'flex';
            }
        });
    }
    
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

    //TODO: Handle 'Add Task' Form Submission
});