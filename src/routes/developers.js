import { Router } from 'express';
import { developers } from '../data/developers.js';
import { sendContactEmail, sendConfirmationEmail } from '../utils/email-service.js';
const router = Router();

// GET all developers (for the grid on developer landing page)
router.get('/', (req, res) => {
    const success = req.query.success;
    const error = req.query.error;
    
    res.render('developer', { 
        developers,
        formData: {},
        currentPage: 'developer',
        title: 'Meet the Developers',
        success: success === 'true',
        error: error === 'true'
    });
});

// GET specific developer details (resume, bio, etc.)
router.get('/:id', (req, res) => {
    const dev = developers.find(d => d.id === parseInt(req.params.id));
    res.json({ developer: dev });
});

// POST contact form submission for a specific developer
router.post('/contact', async (req, res) => {
    const {name, email, tel, subject, message, developerId} = req.body;

    // Basic validation
    if (!name || !email || !message || !subject) {
        return res.redirect('/developers?error=missing');
    }

    // Find the developer
    const developer = developers.find(d => d.id === parseInt(developerId));

    const formData = {
        name,
        email,
        tel: tel || 'Not provided',
        subject,
        message
    };

    const developerInfo = {
        name: developer.name,
        email: developer.email || process.env.EMAIL_FROM, // Use your email if developer doesn't have one
        socials: developer.socials
    };

    try {
        // Send email to the corresponding developer
        const emailResult = await sendContactEmail(formData, developerInfo);

        if (emailResult.success) {
            // Send confirmation email to the user
            await sendConfirmationEmail(email, name, formData, developerInfo);
            
            res.redirect('/developers?success=true');
        } else {
            res.redirect('/developers?error=true');
        }

    } catch (error) {
        console.error('Contact form error:', error);
        res.redirect('/developers?error=true');
    }
});




export default router;