import { Prop, SchemaFactory, Schema } from "@nestjs/mongoose";

@Schema({
  collection: 'events',
  timestamps: true,
  versionKey: false,
})
export class Events {
  @Prop({ required: true, trim: true, index: true })
  name: string;

  @Prop()
  description: string;

  @Prop({ type: String, required: true })
  imageUrl: string;

  @Prop()
  venue: string;

  @Prop({ required: true, enum: ['sports', 'events'], default: 'events' })
  eventType: 'sports' | 'events';

  @Prop()
  eventStartDate: Date;

  @Prop()
  eventEndDate: Date;

  @Prop()
  pageurl: string;

  @Prop({ default: true })
  isActive: boolean;

  @Prop({ default: false })
  isDeleted: boolean;
}
export const EventsSchema = SchemaFactory.createForClass(Events);