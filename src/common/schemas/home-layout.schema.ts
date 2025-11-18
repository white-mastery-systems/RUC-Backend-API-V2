import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { Types, Document } from "mongoose";

export enum HomeSectionType {
  HERO = 'hero',
  ABOUT = 'about',
  RucMOVEMENT = 'ruc_movement',
  NEWSEVENTS = 'news_events',
  PHOTO_GALLERY = 'photo_gallery',
  VIDEO_GALLERY = 'video_gallery',
}

@Schema({ _id: true })
export class PhotoItem {
  @Prop({ type: String, required: true })
  title: string;

  @Prop({ type: String, required: true })
  imageUrl: string;

  @Prop({ type: String })
  caption?: string;

  @Prop({ type: Number, required: true })
  rank: number; // display order (1 = top, 2 = next, etc.)
}
const PhotoItemSchema = SchemaFactory.createForClass(PhotoItem);

@Schema({ _id: true })
export class VideoItem {
  @Prop({ type: String, required: true })
  title: string;

  @Prop({ type: String, required: true })
  subTitle: string;

  @Prop({ type: String, required: true })
  videoUrl: string;

  @Prop({ type: String })
  thumbnailUrl?: string;

  @Prop({ type: Number, required: true })
  rank: number; // display order (1 = top, 2 = next, etc.)
}
const VideoItemSchema = SchemaFactory.createForClass(VideoItem);

@Schema({ _id: true })
export class HeroSlide {

  @Prop({ type: String, required: true })
  desktopImage: string;

  @Prop({ type: String, required: true })
  mobileImage: string;

  @Prop({ type: String })
  heading?: string;

  @Prop({ type: String })
  subheading?: string;

  @Prop({ type: String })
  primaryButtonText: string;

  @Prop({ type: String })
  primaryButtonLink: string;

  @Prop({ type: String })
  secondaryButtonText: string;

  @Prop({ type: String })
  secondaryButtonLink: string;

  @Prop({ type: String })
  tertiaryButtonText: string;

  @Prop({ type: String })
  tertiaryButtonLink: string;

  @Prop({ type: Number })
  rank: number;

  @Prop({ type: Boolean, default: true })
  isActive: boolean;

}
const HeroSlideSchema = SchemaFactory.createForClass(HeroSlide);

@Schema({ _id: true })
export class AboutPhotoItem {
  @Prop({ type: String, required: true })
  imageUrl: string;
}
const AboutPhotoItemSchema = SchemaFactory.createForClass(AboutPhotoItem);

@Schema({ _id: false })
export class AboutSection {
  @Prop({ type: String })
  title?: string;

  @Prop({ type: String })
  description?: string;

  @Prop({ type: String })
  primaryButtonText: string;

  @Prop({ type: String })
  primaryButtonLink: string;

  @Prop({ type: String })
  secondaryButtonText: string;

  @Prop({ type: String })
  secondaryButtonLink: string;

  @Prop({ type: [AboutPhotoItemSchema] })
  images: AboutPhotoItem[];

}
const AboutSectionSchema = SchemaFactory.createForClass(AboutSection);

@Schema({ timestamps: true })
export class RucMovementLayout extends Document {
  @Prop({ required: true })
  heading: string; // e.g. "JOIN RUC MOVEMENT"

  @Prop()
  subheading: string; // e.g. "Experience the power of sport..."

  @Prop({
    type: {
      label: String,  // e.g. "Follow & Watch"
      link: String    // e.g. "https://example.com/follow"
    }
  })
  mainButton: Record<string, any>;

  @Prop({
    type: [
      {
        title: String,        // e.g. "Register"
        description: String,  // e.g. "Show your game — register today..."
        buttonLabel: String,  // e.g. "Join Now"
        buttonLink: String    // e.g. "/register"
      }
    ]
  })
  cards: Array<Record<string, any>>;

  @Prop()
  backgroundImage: string; // optional — background banner image URL

  @Prop({ type: Number })
  rank: number;
}

export const RucMovementLayoutSchema = SchemaFactory.createForClass(RucMovementLayout);

@Schema({ timestamps: true })
export class NewsEventsLayout extends Document {
  // Section Titles
  @Prop({ required: true })
  sectionTitle: string;

  @Prop()
  sectionSubtitle: string;

  @Prop({ type: Number })
  rank: number;
}

export const NewsEventsLayoutSchema = SchemaFactory.createForClass(NewsEventsLayout);


@Schema()
class sectionList {
  @Prop({
    type: String,
    enum: HomeSectionType,
    required: true,
  })
  type: HomeSectionType;

  @Prop({ type: String })
  name: string;

  @Prop({ type: [HeroSlideSchema] })
  heroImages: HeroSlide[];

  @Prop({ type: () => AboutSectionSchema })
  aboutDetails: AboutSection;

  @Prop({ type: () => NewsEventsLayoutSchema })
  newsEventsDetails: NewsEventsLayout;

  @Prop({ type: () => RucMovementLayoutSchema })
  rucMovementDetails: RucMovementLayout;

  @Prop({ type: [VideoItemSchema] })
  videos: VideoItem[];

  @Prop({ type: [PhotoItemSchema] })
  photos: PhotoItem[];

  @Prop({ type: Number, required: true })
  rank: number;

  @Prop({ type: Boolean, default: false })
  isActive: boolean;
}
const sectionListSchema = SchemaFactory.createForClass(sectionList);

@Schema({
  collection: 'home-layouts',
  timestamps: true,
  versionKey: false,
})
export class HomeLayout extends Document {

  @Prop({ type: String })
  name?: string;

  @Prop({ type: [sectionListSchema], default: [] })
  sectionList: sectionList[];

  @Prop({ type: Types.ObjectId, ref: 'admin-users', set: (id: string) => new Types.ObjectId(id) })
  createdBy: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'admin-users', set: (id: string) => new Types.ObjectId(id) })
  updatedBy: Types.ObjectId;

  @Prop({ type: Boolean, default: false })
  isActive: boolean;

  @Prop({ type: Boolean, default: false })
  isDeleted: boolean;
}

export const HomeLayoutSchema = SchemaFactory.createForClass(HomeLayout);