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

    // Theme switching functionality
    const themeSelect = document.getElementById("color-preference");
    if (themeSelect) {
        // Set current theme value from localStorage or body class
        const currentTheme = localStorage.getItem('user-theme-preference') || 'dark';
        themeSelect.value = currentTheme;

        // Handle theme change
        themeSelect.addEventListener("change", function(e) {
            const newTheme = e.target.value;
            applyTheme(newTheme);
            localStorage.setItem('user-theme-preference', newTheme);
        });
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

/**
 * Apply theme to the page
 * @param {string} theme - 'light' or 'dark'
 */
function applyTheme(theme) {
    if (theme === 'light') {
        document.body.classList.add('light-theme');
        document.documentElement.classList.add('light-theme');
    } else {
        document.body.classList.remove('light-theme');
        document.documentElement.classList.remove('light-theme');
    }
}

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
