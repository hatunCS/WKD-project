// Code copied and adapted from https://developer.mozilla.org/en-US/docs/Web/API/HTML_Drag_and_Drop_API/Kanban_board

// setup the dragAndDrop functionality on page load
document.addEventListener('DOMContentLoaded', function () {
    setupDragAndDrop();
});

// Keep setup code in a function so it can be called on page load as well as whenever we reload the task board
function setupDragAndDrop() {
    const columns = document.querySelectorAll("#task-board .columns .column");
    columns.forEach((column) => {
        column.addEventListener("dragover", (event) => {
            // Test a custom type we will set later
            if (event.dataTransfer.types.includes("task")) {
                event.preventDefault();
            }
        });
    });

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

            // TODO: ensure that tasks that would use a resource already reserved by a task in progress or in review cannot also be moved to in progress

            // ensure that tasks that would use a resource already reserved by a task in progress or in review cannot also be moved to in progress
            if (draggedTask.dataset.taskStatus === "completed") {
                alert("Task is completed! Cannot move task.");
                const placeholder = column.querySelector(".placeholder");
                placeholder?.remove();
                return;
            }

            // clean up the placeholder before making the backend call to make the app feel quicker
            const placeholder = column.querySelector(".placeholder");
            if (!placeholder) return;
            draggedTask.remove();
            draggedTask = column.children[1].insertBefore(draggedTask, placeholder);
            placeholder.remove();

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