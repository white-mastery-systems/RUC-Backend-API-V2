import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type GalleryDocument = Gallery & Document;

@Schema({ _id: false })
class ImageUrl {
  @Prop({ required: true })
  imageUrl: string;
}
const ImageUrlSchema = SchemaFactory.createForClass(ImageUrl);

@Schema({ _id: false })
class Video {
  @Prop({ required: true })
  videoUrl: string;

  @Prop({ required: true, enum: ['file', 'youtube'], default: 'file' })
  videoSource: 'file' | 'youtube';
}
const VideoSchema = SchemaFactory.createForClass(Video);

@Schema({ timestamps: true })
export class Gallery {
  @Prop({ required: true })
  title: string;

  @Prop()
  description?: string;

  @Prop({ required: true, enum: ['sports', 'events'], default: 'events' })
  galleryType: 'sports' | 'events';

  @Prop({ required: true })
  coverImage: string;

  @Prop({ type: [ImageUrlSchema], default: [] })
  imageUrls?: ImageUrl[];

  @Prop({ type: [VideoSchema], default: [] })
  videos?: Video[];

  @Prop({ default: true })
  isActive: boolean;

  @Prop({ default: false })
  isDeleted: boolean;

  @Prop({ type: Types.ObjectId, refPath: 'galleryType', set: (id: string) => new Types.ObjectId(id) })
  refId: Types.ObjectId;

  @Prop()
  date: Date;

  @Prop()
  subTitle: String;
  
  @Prop()
  location: string
}

export const GallerySchema = SchemaFactory.createForClass(Gallery);
