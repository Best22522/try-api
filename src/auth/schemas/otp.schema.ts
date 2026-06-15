import {
  Prop,
  Schema,
  SchemaFactory,
} from '@nestjs/mongoose';

import { Document }
from 'mongoose';

@Schema()
export class Otp extends Document {

  @Prop()
  email!: string;

  @Prop()
  otp!: string;

  @Prop()
  expiresAt!: Date;
}

export const OtpSchema =
  SchemaFactory.createForClass(Otp);