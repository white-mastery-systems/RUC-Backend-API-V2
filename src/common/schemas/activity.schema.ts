import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

@Schema({ _id: true })
export class Activity {
  @Prop({ type: String, required: true })
  action: string; // e.g., 'login', 'update_profile', 'delete_post'

  @Prop({ type: String })
  description?: string;

  @Prop({ type: Date, default: Date.now })
  createdAt: Date;
}

const ActivitySchema = SchemaFactory.createForClass(Activity);

@Schema({ timestamps: false })
export class ActivityLog extends Document {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  userId: Types.ObjectId;

  @Prop({ type: [ActivitySchema], default: [] })
  activities: Activity[];

  @Prop({ type: Date, default: Date.now })
  createdAt: Date;
}

export const ActivityLogSchema = SchemaFactory.createForClass(ActivityLog);
