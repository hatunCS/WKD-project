// user-profile.js

document.addEventListener("DOMContentLoaded", () => {
    const tabs = document.querySelectorAll("#tabs li a");
    const contents = document.querySelectorAll("#content > div");

    if (tabs.length === 0 || contents.length === 0) return;

    // Hide all content sections
    function hideAll() {
        contents.forEach((div) => (div.style.display = "none"));
        document
            .querySelectorAll("#tabs li")
            .forEach((li) => li.removeAttribute("id"));
    }

    // Show selected tab content
    function showTab(tabName) {
        hideAll();

        // Show the corresponding content div
        const activeContent = document.getElementById(tabName);
        if (activeContent) activeContent.style.display = "block";

        // Add ID=current for CSS highlight on current tab
        const activeTab = document.querySelector(
            `#tabs li a[name="${tabName}"]`
        );
        if (activeTab && activeTab.parentElement) {
            activeTab.parentElement.id = "current";
        }
    }

    // Attach click events
    tabs.forEach((a) => {
        a.addEventListener("click", (e) => {
            e.preventDefault(); // stops jump
            const tabName = a.getAttribute("name");
            showTab(tabName);
        });
    });

    // Default: show first tab
    const defaultTab = tabs[0].getAttribute("name");
    showTab(defaultTab);
});

// function to send user to google profile
function googleProfileButton() {
    window.location.href = "https://myaccount.google.com/";
}
