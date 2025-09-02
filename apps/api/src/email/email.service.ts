import { Injectable } from '@nestjs/common'
import nodemailer from 'nodemailer'

@Injectable()
export class EmailService {
  private transporter = nodemailer.createTransport({
    host: process.env.MAIL_HOST || 'mailhog',
    port: Number(process.env.MAIL_PORT || 1025),
    secure: false
  })

  async send(to: string, subject: string, text: string) {
    const from = process.env.MAIL_FROM || 'no-reply@bankme.local'
    await this.transporter.sendMail({ from, to, subject, text })
  }
}
