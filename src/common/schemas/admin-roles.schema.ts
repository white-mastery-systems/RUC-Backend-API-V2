import { Schema, Prop, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({
  collection: 'admin-roles',
  timestamps: true,
  versionKey: false,
})
export class AdminRoles extends Document {
  @Prop({ required: true })
  name: string;

  @Prop({ type: Boolean, default: true })
  isActive: boolean;

  @Prop({ type: Boolean, default: false })
  isDeleted: boolean;

  @Prop()
  userCount?: number;

  @Prop()
  permissionLength?: string;

  @Prop({ type: [String] }) // Defines an array of strings
  permission?: string[];
}

export const AdminRolesSchema = SchemaFactory.createForClass(AdminRoles);
