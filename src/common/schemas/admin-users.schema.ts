import { Schema, Prop, SchemaFactory } from '@nestjs/mongoose';
import mongoose, { Document, Types } from 'mongoose';

@Schema({
  collection: 'admin-users',
  timestamps: true,
  versionKey: false,
})
export class AdminUsers extends Document {
  @Prop({ required: true })
  name: string;

  @Prop({ required: true, unique: true })
  email: string;

  @Prop()
  password: string;

  @Prop()
  dialCode: string;

  @Prop()
  profile_image: string;

  @Prop({ required: true })
  mobile: string;

  @Prop({
    type: Types.ObjectId,
    required: true,
    ref: 'Role',
    set: (id: string) => new mongoose.Types.ObjectId(id),
  })
  userRoleId: Types.ObjectId;

  @Prop({ index: true })
  sessionKey: string;

  @Prop({ type: Boolean, default: true })
  isActive: boolean;

  @Prop({ type: Boolean, default: false })
  isDeleted: boolean;

  @Prop()
  resetToken?: string;

  @Prop()
  resetTokenExpiry?: Date;

  @Prop()
  forgotRequestAt?: Date;

  @Prop({
    type: Types.ObjectId,
    required: true,
    ref: 'admin-users',
    set: (id: string) => new mongoose.Types.ObjectId(id),
  })
  updatedBy: Types.ObjectId;

  @Prop({
    type: Types.ObjectId,
    required: true,
    ref: 'admin-users',
    set: (id: string) => new mongoose.Types.ObjectId(id),
  })
  createdBy: Types.ObjectId;

  @Prop({
    type: Types.ObjectId,
    ref: 'admin-users',
    set: (id: string) => new mongoose.Types.ObjectId(id),
  })
  deletedBy: Types.ObjectId;

  @Prop()
  profile: string;
}

export const AdminUsersSchema = SchemaFactory.createForClass(AdminUsers);
