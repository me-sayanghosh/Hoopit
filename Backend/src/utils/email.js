import nodemailer from 'nodemailer';
import { AppError } from './httpError.js';

const getSmtpConfig = () => {
    const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, SMTP_SECURE } = process.env;
    if (!SMTP_HOST || !SMTP_PORT || !SMTP_USER || !SMTP_PASS) {
        return null;
    }

    const port = Number(SMTP_PORT);
    return {
        host: SMTP_HOST,
        port,
        secure: SMTP_SECURE === 'true' || port === 465,
        auth: {
            user: SMTP_USER,
            pass: SMTP_PASS,
        },
    };
};

const createTransporter = () => {
    const config = getSmtpConfig();
    if (!config) return null;

    return nodemailer.createTransport({
        ...config,
        connectionTimeout: 15000,
        greetingTimeout: 15000,
    });
};

export const isEmailConfigured = () => Boolean(getSmtpConfig());

export const sendPasswordResetCode = async (email, code) => {
    const transporter = createTransporter();
    if (!transporter) {
        return false;
    }

    const from = process.env.MAIL_FROM || process.env.SMTP_USER || 'Hoopit <no-reply@hoopit.local>';

    try {
        await transporter.sendMail({
            from,
            to: email,
            subject: 'Your Hoopit password reset code',
            text: `Your Hoopit password reset code is ${code}. It expires in 10 minutes.`,
            html: `
                <div style="font-family: Arial, sans-serif; color: #111827; line-height: 1.5;">
                    <h2 style="margin: 0 0 12px;">Reset your Hoopit password</h2>
                    <p>Use this verification code to reset your password:</p>
                    <p style="font-size: 28px; font-weight: 700; letter-spacing: 6px; margin: 16px 0;">${code}</p>
                    <p>This code expires in 10 minutes. If you did not request it, you can ignore this email.</p>
                </div>
            `,
        });
    } catch (error) {
        throw new AppError('Failed to send password reset email.', 502);
    }

    return true;
};
