import express from 'express';
import { compileRejectedTemples, compileSelectedTemples, compileTemples, sendMail } from '../config/mail.js';


const sendMailRouter = express.Router();

sendMailRouter.route('/sendmail').post(async (req, res) => {
    const { gmail, username } = await req.body
    const response = await sendMail({
        to: gmail,
        name: username,
        subject: " Thank you for applying",
        body: compileTemples(username)
    })

    if (response?.messageId) {
        res.status(200).json({ success: true }); // Send proper JSON response
    } else {
        res.status(400).json({ success: false });
    }
})

sendMailRouter.route('/reject').post(async (req, res) => {
    const { gmail, username } = await req.body
    const response = await sendMail({
        to: gmail,
        name: username,
        subject: "Sorry",
        body: compileRejectedTemples(username)
    })

    if (response?.messageId) {
        res.status(200).json({ success: true }); // Send proper JSON response
    } else {
        res.status(400).json({ success: false });
    }
})

sendMailRouter.route('/select').post(async (req, res) => {
    const { gmail, username } = await req.body
    const response = await sendMail({
        to: gmail,
        name: username,
        subject: "Congratulations",
        body: compileSelectedTemples(username)
    })

    if (response?.messageId) {
        res.status(200).json({ success: true }); // Send proper JSON response
    } else {
        res.status(400).json({ success: false });
    }
})

export default sendMailRouter;