import "dotenv/config";
import nodemailer from "nodemailer";
import handlebars from "handlebars";
import { Templates } from "./design/Templates.js";
import { SendSelectedTemplate } from "./design/TemplatesSelected.js";
import { SendRejectedTemplate } from "./design/TemplatesRejected.js";

export const sendMail = async ({ to, name, subject, body }) => {
    const { SMTP_PASSWORD, SMTP_EMAIL } = process.env;

    const transport = nodemailer.createTransport({
        service: "gmail",
        auth: {
            user: SMTP_EMAIL,
            pass: SMTP_PASSWORD
        }
    });



    try {
        const textResult = await transport.verify()
        console.log(textResult)

    } catch (error) {
        console.log(error)
        return
    }

    try {
        const sendResult = await transport.sendMail(
            {
                from: SMTP_EMAIL,
                to,
                subject,
                html: body
            }
        )
        return sendResult

    } catch (error) {
        console.log(error)

    }
};

export const compileTemples = (name) => {
    const template = handlebars.compile(Templates)

    const htmlBody = template({
        name: name
    })

    return htmlBody
}

export const compileSelectedTemples = (name) => {
    const template = handlebars.compile(SendSelectedTemplate)

    const htmlBody = template({
        name: name
    })

    return htmlBody
}

export const compileRejectedTemples = (name) => {
    const template = handlebars.compile(SendRejectedTemplate)

    const htmlBody = template({
        name: name
    })

    return htmlBody
}