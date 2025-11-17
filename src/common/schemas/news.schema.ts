import { Prop, SchemaFactory, Schema } from "@nestjs/mongoose";

@Schema({
  collection: 'news',
  timestamps: true,
  versionKey: false,
})
export class News {
  @Prop({ required: true, trim: true, index: true })
  name: string;

  @Prop()
  description: string;

  @Prop({ type: String, required: true })
  imageUrl: string;

  @Prop()
  venue: string;

  @Prop({ required: true, enum: ['sports', 'events'], default: 'events' })
  newsType: 'sports' | 'events';

  @Prop()
  newsStartDate: Date;

  @Prop()
  newsEndDate: Date;

  @Prop()
  pageurl: string;

  @Prop({ default: true })
  isActive: boolean;

  @Prop({ default: false })
  isDeleted: boolean;
}
export const NewsSchema = SchemaFactory.createForClass(News);