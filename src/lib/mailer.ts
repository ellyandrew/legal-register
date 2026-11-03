import nodemailer from "nodemailer"

// export const transporter = nodemailer.createTransport({
//   host: process.env.SMTP_HOST,
//   port: Number(process.env.SMTP_PORT),
//   secure: false,
//   auth: {
//     user: process.env.SMTP_USER,
//     pass: process.env.SMTP_PASS
//   }
// })

// export const sendMail = async (to: string, subject: string, html: string) => {
//   await transporter.sendMail({
//     from: `"Legal Data Register" <${process.env.SMTP_USER}>`,
//     to,
//     subject,
//     html
//   })
// }

// Gmail
export const transporter = nodemailer.createTransport({
  host: "smtp.gmail.com",
  port: 465,
  secure: true,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
})