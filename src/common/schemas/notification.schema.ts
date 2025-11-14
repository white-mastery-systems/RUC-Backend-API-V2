import { Schema, Prop, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

@Schema({ timestamps: true })
class messageData {
  @Prop()
  sender_name: string;

  @Prop({
    type: Types.ObjectId,
    ref: 'admin-users',
    set: (id: string) => new Types.ObjectId(id),
  })
  sender_id: Types.ObjectId;

  @Prop()
  message: string;

  @Prop({ type: Boolean, default: false })
  viewed: boolean;

  @Prop()
  type: string;
}
const messageDataSchema = SchemaFactory.createForClass(messageData);

@Schema({
  collection: 'notification',
  timestamps: true,
  versionKey: false,
})
export class Notifications extends Document {
  @Prop({
    type: Types.ObjectId,
    ref: 'admin-users',
    set: (id: string) => new Types.ObjectId(id),
  })
  userId: Types.ObjectId;

  @Prop({ type: [messageDataSchema], default: [] })
  list?: messageData[];
}

export const NotificationsSchema = SchemaFactory.createForClass(Notifications);
