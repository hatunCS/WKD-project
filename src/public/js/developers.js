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
            document.querySelector('.dev-name-display').textContent = dev.name;
            document.getElementById('developer-id').value = dev.id;
            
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

            // The 'dev-lower' container becomes visible once user clicks on a dev's profile card
            document.querySelector('.dev-lower').classList.add('visible');

            // Scroll to the profile section when user clicks on a dev's profile
            document.querySelector('.dev-profile').scrollIntoView({ 
                behavior: 'smooth',
                block: 'start'
            });

        } catch (error) {
            console.error('Error fetching developer:', error);
        }
    });
});

// CONTACT FORM SECTION
const contactForm = document.getElementById('contact-form');

if (contactForm) {
    contactForm.addEventListener('submit', async function(e) {
        e.preventDefault(); // Prevent default form submission
        
        const formData = new FormData(contactForm);
        const data = {
            name: formData.get('name'),
            email: formData.get('email'),
            message: formData.get('message'),
            tel: formData.get('tel'),
            subject: formData.get('subject')
        };
        
        // Basic client-side validation
        if (!data.name || !data.email || !data.message || !data.subject) {
            alert('Please fill in all required fields.');
            return;
        }
        
        // For now, just submit the form normally
        contactForm.submit();
    });
}

// FORM VALIDATION
// Real-time email validation
const emailInput = document.getElementById('email');
const telInput = document.getElementById('tel');
let validationTimeout;
let telValidationTimeout;

// Email validation function
function validateEmailModern(email) {
    return new Promise((resolve, reject) => {
        // Basic email regex pattern
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        
        if (emailPattern.test(email)) {
            resolve();
        } else {
            reject(new Error('Invalid email'));
        }
    });
}

// Phone validation function
function validatePhoneModern(digits) {
    return new Promise((resolve, reject) => {
        // Check if it's 10 digits (US phone number)
        if (digits.length === 10) {
            resolve();
        } else {
            reject(new Error('Invalid phone number'));
        }
    });
}

if (emailInput) {
    emailInput.addEventListener('input', function() {
        clearTimeout(validationTimeout);
        
        // Debounce validation (wait for user to stop typing)
        validationTimeout = setTimeout(async () => {
            const email = this.value;
            
            if (email.length > 0) {
                try {
                    await validateEmailModern(email);
                    this.style.borderColor = '#28a745'; // Green
                } catch (error) {
                    this.style.borderColor = '#dc3545'; // Red
                }
            } else {
                this.style.borderColor = ''; // Reset
            }
        }, 1000);
    });
}

if (telInput) {
    // Real-time phone validation
    telInput.addEventListener('input', function() {
        clearTimeout(telValidationTimeout);
        
        let digits = this.value.replace(/\D/g, ''); // remove non-digits
        if (digits.length > 0) {
            if (digits.length <= 3) {
                this.value = `(${digits}`;
            } else if (digits.length <= 6) {
                this.value = `(${digits.slice(0,3)})${digits.slice(3)}`;
            } else {
                this.value = `(${digits.slice(0,3)})${digits.slice(3,6)}-${digits.slice(6,10)}`;
            }
        }
        
        // Debounce validation (wait for user to stop typing)
        telValidationTimeout = setTimeout(async () => {
            const telDigits = this.value.replace(/\D/g, ''); // strip non-digits
            if (telDigits.length > 0) {
                try {
                    await validatePhoneModern(telDigits);
                    this.style.borderColor = '#28a745'; // Green
                } catch (error) {
                    this.style.borderColor = '#dc3545'; // Red
                }
            } else {
                this.style.borderColor = ''; // Reset
            }
        }, 1000);
    });
}