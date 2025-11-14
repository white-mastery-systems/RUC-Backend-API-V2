import { MailerService } from '@nestjs-modules/mailer';
import { Injectable } from '@nestjs/common';

@Injectable()
export class EmailService {
  constructor(private readonly mailerService: MailerService) {}

  async otpMail(sendData, otp) {
    const mailData = {
      to: sendData.email,
      subject: 'Your Riseup Champion OTP for Password Reset',
      template: './otp.html',
      context: {
        otp: otp,
        name: sendData.name,
      },
    };
    try {
      const mailStatus = await this.mailerService.sendMail(mailData);
      return mailStatus;
    } catch (error) {
      return error;
    }
  }

  async approvedMail(sendData) {
    const mailData = {
      to: sendData.email,
      subject: sendData.subject,
      template:  sendData.fileName,
      context: {...sendData} ,
    };
    try {
      const mailStatus = await this.mailerService.sendMail(mailData);
      return mailStatus;
    } catch (error) {
      return error;
    }
  }

  async signupMail(sendData) {
    const mailData = {
      to: sendData.email,
      subject: 'Welcome to Riseup Champion',
      template: './signup.html',
      context: { name: sendData.name },
    };
    try {
      const mailStatus = await this.mailerService.sendMail(mailData);
      return mailStatus;
    } catch (error) {
      return error;
    }
  }
  
}
