
const nodemailer = require('nodemailer');

// Gmail credentials from .env
const emailUser = (process.env.EMAIL_USER || '').trim();
const emailPass = (process.env.EMAIL_PASS || '').replace(/\s/g, '');

// Create transporter
const transporter = nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 465,
    secure: true,
    auth: {
        user: emailUser,
        pass: emailPass
    }
});

// Verify SMTP connection
transporter.verify((error, success) => {
    if (error) {
        console.error('SMTP CONNECTION FAILED:', error.message);
    } else {
        console.log('SMTP SERVER READY:', success);
    }
});

// Send Email Function
const sendEmail = async (to, subject, text) => {
    try {
        if (!emailUser || !emailPass) {
            throw new Error('EMAIL_USER or EMAIL_PASS is missing in .env');
        }

        const info = await transporter.sendMail({
            from: emailUser,
            to: to,
            subject: subject,
            text: text
        });

        console.log('EMAIL SENT SUCCESSFULLY:', info.messageId);

        return info;

    } catch (error) {
        console.error('NODEMAILER ERROR:', error);
        throw error;
    }
};

module.exports = sendEmail;
