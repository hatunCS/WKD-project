import nodemailer from 'nodemailer';

// Create reusable transporter object using SMTP
const createTransporter = () => {
  return nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: process.env.EMAIL_PORT,
    secure: false, // true for 465, false for other ports
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });
};

// Function to send contact form email
const sendContactEmail = async (formData, developerInfo) => {
  try {
    const transporter = createTransporter();
    
    // Define email options
    const mailOptions = {
      from: process.env.EMAIL_FROM,
      to: developerInfo.email || process.env.EMAIL_FROM, // Send to developer's email
      subject: `Contact Request from ${formData.name} RE: [${formData.subject}]`,
      html: `
        <div style="background-color: #f2f2f2; padding: 20px; border-radius: 8px; text-align: center;">
          <div style="border: 2px solid #28a745; background-color: #e6f9e6; padding: 10px; border-radius: 5px; margin: 0 auto 10px auto; max-width: 600px; text-align: left;">
            <h2 style="margin: 0; color: #1d8334ff; text-align: center;">
              ${formData.name} wants to connect with you, ${developerInfo.name}!
            </h2>
            <p style="text-align: center; color: #1d8334ff;">Subject: ${formData.subject}</p>
          </div>

          <div style="display: inline-block; border: 2px solid #1E90FF; background-color: #e6f0ff; padding: 10px; border-radius: 5px; margin: 0 auto 10px auto; max-width: 500px; text-align: left;">
            <p style="margin: 10px; font-size: 18px; color: #373837ff;"><strong>Name:</strong> ${formData.name}</p>
            <p style="margin: 10px; font-size: 18px; color: #373837ff;"><strong>Email:</strong> ${formData.email}</p>
            <p style="margin: 10px; font-size: 18px; color: #373837ff;"><strong>Phone:</strong> ${formData.tel}</p>
          </div>

          <div style="border: 2px solid #FF4136; background-color: #ffe6e6; padding: 10px; border-radius: 5px; margin: 0 auto; max-width: 600px; text-align: left;">
            <p style="margin: 0; font-size: 16px;"><strong>Message: </strong></p>
            <p style="margin: 0; font-size: 16px;">${formData.message.replace(/\n/g, '<br>')}</p>
          </div>

          <hr style="margin: 20px auto; max-width: 600px;">
          <p><em>Sent from the team website contact form</em></p>
        </div>
      `,
      text: `
        New Contact Form Submission for ${developerInfo.name}
        
        Name: ${formData.name}
        Email: ${formData.email}
        Phone: ${formData.tel}
        Subject: ${formData.subject}
        
        Message:
        ${formData.message}
        
        Sent from the team website contact form
      `
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('Email sent successfully:', info.messageId);
    return { success: true, messageId: info.messageId };
    
  } catch (error) {
    console.error('Error sending email:', error);
    return { success: false, error: error.message };
  }
};

// Function to send confirmation email to the user
const sendConfirmationEmail = async (userEmail, userName, formData, developerInfo) => {
  try {
    const transporter = createTransporter();
    
    // Build social links HTML if developer has socials
    let socialLinksHTML = '';
    if (developerInfo.socials) {
      socialLinksHTML = '<p style="font-size: 14px; color: #555555; margin: 5px 0; text-align: left;">You can find me on:</p>';
      if (developerInfo.socials.linkedin) {
        socialLinksHTML += `<p style="font-size: 14px; color: #555555; margin: 5px 0; text-align: left;">LinkedIn: ${developerInfo.socials.linkedin}</p>`;
      }
      if (developerInfo.socials.github) {
        socialLinksHTML += `<p style="font-size: 14px; color: #555555; margin: 5px 0; text-align: left;">Github: ${developerInfo.socials.github}</p>`;
      }
      if (developerInfo.socials.leetcode) {
        socialLinksHTML += `<p style="font-size: 14px; color: #555555; margin: 5px 0; text-align: left;">LeetCode: ${developerInfo.socials.leetcode}</p>`;
      }
    }
    
    const mailOptions = {
      from: process.env.EMAIL_FROM,
      to: userEmail,
      subject: `Thank you for contacting ${developerInfo.name}!`,
      html: `
        <div style="background-color: #343f37ff; padding: 40px; text-align: center;">
          <div style="background-color: #97bea0ff; padding: 20px 30px; border-radius: 8px; display: inline-block; max-width: 600px; text-align: center; font-family: Helvetica, Arial, sans-serif;">

            <h2 style="margin-top: 0; color: #333333;">Thanks for reaching out, ${userName}!</h2>
            <p style="font-size: 16px; color: #555555; margin: 10px 0;">I hear you have a ${formData.subject} inquiry!</p>

            <p style="font-size: 16px; color: #555555; text-align: left;"><strong>Your message:</strong></p>
            <p style="font-size: 16px; color: #555555; text-align: left;">${formData.message.replace(/\n/g, '<br>')}</p>

            <p style="font-size: 16px; color: #555555; margin: 10px 0; text-align: left;">I look forward to discussing this in further detail and I will reach out to you soon!<br>
            Best regards,<br>${developerInfo.name}</p>

            <hr style="border: none; border-top: 2px solid #d4edda; margin: 20px 0; width: 100%;">

            <div style="background-color: #838fd6ff; padding: 15px; border-radius: 5px; text-align: center;">
              <h2 style="margin: 0 0 10px 0; color: #333333;">Want to Connect?</h2>
              ${socialLinksHTML}
            </div>

          </div>
        </div>
      `,
      text: `
        Thank you for your message, ${userName}!
        
        I've received your contact form submission and will get back to you soon.
        
        Best regards,
        ${developerInfo.name}
      `
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('Confirmation email sent:', info.messageId);
    return { success: true };
    
  } catch (error) {
    console.error('Error sending confirmation email:', error);
    return { success: false, error: error.message };
  }
};

export {
  sendContactEmail,
  sendConfirmationEmail
};