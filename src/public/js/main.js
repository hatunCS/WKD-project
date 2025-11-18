// CS330 Team Project - Client-side JavaScript

document.addEventListener("DOMContentLoaded", function () {
    console.log("🚀 CS330 WKD Inc. - Development Mode");

    // Add development indicator if in development
    if (window.location.hostname === "localhost") {
        const devIndicator = document.createElement("div");
        devIndicator.className = "dev-indicator";
        devIndicator.textContent = "🔧 DEV MODE";
        document.body.appendChild(devIndicator);
    }

    // Basic form validation placeholder
    const forms = document.querySelectorAll("form");
    forms.forEach((form) => {
        form.addEventListener("submit", function (e) {
            // Basic validation will be enhanced in development
            console.log("Form submitted:", form.id || "unnamed form");
        });
    });
});

// function to show profile content
function showProfileContent() {
    const dropdown = document.getElementById("profile-content");
    if (dropdown) {
        if (dropdown.style.display === "block") {
            dropdown.style.display = "none";
        } else {
            dropdown.style.display = "block";
        }
    }
}
