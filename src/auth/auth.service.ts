import { Injectable } from '@nestjs/common';
import { InjectModel }from '@nestjs/mongoose';
import { Model } from 'mongoose';
import * as nodemailer from 'nodemailer';
import { Otp } from './schemas/otp.schema';

@Injectable()
export class AuthService {

  constructor(
    @InjectModel(Otp.name)
    private otpModel: Model<Otp>,
  ) {}

  async sendOtp(email: string) {

    // random OTP
    const otp =
      Math.floor(
        100000 + Math.random() * 900000
      ).toString();

    console.log('Generated OTP:', otp);
    // 5 min
    const expiresAt =
      new Date(
        Date.now() + 5 * 60 * 1000
      );

    await this.otpModel.deleteMany({ email,});  

    // save
    await this.otpModel.create({
      email,
      otp,
      expiresAt,
    });

    // mail transport
    const transporter =
      nodemailer.createTransport({

        service: 'gmail',

        auth: {
          user:
            process.env.EMAIL_USER,

          pass:
            process.env.EMAIL_PASS,
        },
      });

    // send
    await transporter.sendMail({

      from:
        process.env.EMAIL_USER,

      to: email,

      subject: 'OTP Code',

      text:
        `Your OTP is ${otp}`,
    });

    return {
      message: 'OTP sent',
    };
  }

  async verifyOtp(
  email: string,
  otp: string,
) {

  email = email.trim();
  otp = otp.trim();

  console.log(email);
  console.log(otp);

  const otpRecord =
    await this.otpModel.findOne({
      email,
    });

  console.log(otpRecord);

  if (!otpRecord) {

    return {
      success: false,
      message: 'No OTP found',
    };
  }

  if (otpRecord.otp !== otp) {

    return {
      success: false,
      message: 'Wrong OTP',
    };
  }

  const now = new Date();

  if (
    otpRecord.expiresAt < now
  ) {

    return {
      success: false,
      message: 'OTP expired',
    };
  }

  await this.otpModel.deleteOne({
    _id: otpRecord._id,
  });

  return {
    success: true,
    message: 'OTP verified',
  };
}
}