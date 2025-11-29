const nodemailer = require('nodemailer');

const sendEmail = async (to, subject, text) => {
    if (!process.env.SMTP_HOST) {
        console.log(`[EMAIL SIMULATION] To: ${to}, Subject: ${subject}, Body: ${text}`);
        return;
    }

    try {
        const transporter = nodemailer.createTransport({
            host: process.env.SMTP_HOST,
            port: process.env.SMTP_PORT,
            auth: {
                user: process.env.SMTP_USER,
                pass: process.env.SMTP_PASS
            }
        });

        await transporter.sendMail({
            from: process.env.SMTP_FROM || 'noreply@clinic.com',
            to,
            subject,
            text
        });
        console.log(`Email sent to ${to}`);
    } catch (error) {
        console.error('Email send failed:', error);
    }
};

const sendSMS = async (to, message) => {
    console.log(`[SMS SIMULATION] To: ${to}, Message: ${message}`);
};

module.exports = { sendEmail, sendSMS };
