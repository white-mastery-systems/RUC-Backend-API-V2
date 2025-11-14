import { Schema, Prop, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export enum LoginStatus {
  SUCCESS = 'success',
  FAILED = 'failed',
}

@Schema({
  collection: 'login-history',
  timestamps: false,
  versionKey: false
})
export class LoginHistory extends Document {
  @Prop({ type: Types.ObjectId, ref: 'AdminUsers', required: true, index: true })
  userId: Types.ObjectId; // Reference to the user

  @Prop({ required: true })
  ipAddress: string; // IP address of the user

  @Prop()
  userAgent: string; // Device/browser information

  @Prop({ enum: LoginStatus, required: true })
  status: LoginStatus; // success or failed

  @Prop({ default: Date.now })
  loginTime: Date; // Login timestamp
}

export const LoginHistorySchema = SchemaFactory.createForClass(LoginHistory);