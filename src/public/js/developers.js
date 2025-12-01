const iconMap = {
    linkedin: '<i class="fab fa-linkedin"></i>',
    github: '<i class="fab fa-github"></i>',
    leetcode: '<i class="fas fa-code"></i>'
};

// When a developer card is clicked
document.querySelectorAll('.dev-card').forEach(card => {
    card.addEventListener('click', async function() {
        const devId = this.id.replace('dev', ''); // Extract number from id
        
        try {
            // Fetch developer details from the API
            const response = await fetch(`/developers/${devId}`);
            const data = await response.json();
            const dev = data.developer;
            
            // Update profile section
            document.getElementById('dev-img').src = dev.photo;
            document.getElementById('dev-name').textContent = dev.name;
            document.getElementById('dev-role').textContent = dev.title;
            document.getElementById('dev-skill').textContent = dev.resume.skills.join(', ');
            document.getElementById('dev-bio').textContent = dev.bio;
            
            // Populate social links
            const socialIconsContainer = document.getElementById('social-icons');
            socialIconsContainer.innerHTML = ''; // Clear previous icons
            
            if (dev.socials) {
                Object.keys(dev.socials).forEach(platform => {
                    const link = document.createElement('a');
                    link.href = dev.socials[platform];
                    link.target = '_blank';
                    link.className = 'social-icon';
                    link.innerHTML = iconMap[platform];
                    socialIconsContainer.appendChild(link);
                });
            }

            // Update contact section
            document.getElementById('contact-name').textContent = dev.name;
            // Add phone and email to your developers.js data if you want these populated

            // The 'dev-lower' container becomes visible once user clicks on a dev's profile card
            document.querySelector('.dev-lower').classList.add('visible');

            // Scroll to the profile section when user clicks on a dev's profile
            document.querySelector('.dev-profile').scrollIntoView({ 
                behavior: 'smooth',
                block: 'start'
            })

        } catch (error) {
            console.error('Error fetching developer:', error);
        }
    });
});