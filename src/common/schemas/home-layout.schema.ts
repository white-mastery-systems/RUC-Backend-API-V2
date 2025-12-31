import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { Types, Document } from "mongoose";

export enum HomeSectionType {
  HERO = 'hero',
  ABOUT = 'about',
  POSTER_CARDS = 'poster_cards',
  CTA = 'cta',
  NEWSEVENTS = 'news_events',
  PHOTO_GALLERY = 'photo_gallery',
  VIDEO_GALLERY = 'video_gallery',
}

//hero section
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
}
const HeroSlideSchema = SchemaFactory.createForClass(HeroSlide);


//about section
@Schema({ _id: false })
export class AboutSection {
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

  @Prop([
    {
      imageUrl: { type: String, required: true },
    },
  ])
  images: { imageUrl: string }[];
}
const AboutSectionSchema = SchemaFactory.createForClass(AboutSection);


//poster cards section
@Schema({ _id: false })
export class PosterCardItem {
  @Prop({ type: String })
  title: string;

  @Prop({ type: String })
  description: string;

  @Prop({ type: String })
  dateTime: string;  // Example: "03 September 2025 - 10:00 AM"

  @Prop({ type: String })
  imageUrl: string;

  @Prop({ type: String })
  primaryButtonText: string;

  @Prop({ type: String })
  primaryButtonLink: string;

  @Prop({ type: String })
  secondaryButtonText: string;

  @Prop({ type: String })
  secondaryButtonLink: string;

  @Prop({ type: Number })
  rank: number;
}
export const PosterCardItemSchema = SchemaFactory.createForClass(PosterCardItem);


//cta section
@Schema({ timestamps: false })
export class ctaLayout extends Document {
  @Prop({
    type: {
      label: String,
      link: String
    }
  })
  mainButton: Record<string, any>;

  @Prop({
    type: [
      {
        title: String,
        description: String,
        buttonLabel: String,
        buttonLink: String
      }
    ]
  })
  cards: Array<Record<string, any>>;

  @Prop()
  backgroundImage: string;
}
const ctaLayoutSchema = SchemaFactory.createForClass(ctaLayout);


@Schema({ _id: false })
export class PhotoItem {
  @Prop({ type: String, required: true })
  title: string;

  @Prop({ type: String, required: true })
  imageUrl: string;

  @Prop({ type: Number, required: true })
  rank: number;
}
const PhotoItemSchema = SchemaFactory.createForClass(PhotoItem);


@Schema({ _id: false })
export class VideoItem {
  @Prop({ type: String, required: true })
  title: string;

  @Prop({ type: String })
  subTitle?: string;

  @Prop({ type: String, required: true })
  videoUrl: string;

  @Prop({ type: String })
  thumbnailUrl?: string;

  @Prop({ type: Number, required: true })
  rank: number;
}
const VideoItemSchema = SchemaFactory.createForClass(VideoItem);





@Schema({ _id: true })
class sectionList {
  @Prop({
    type: String,
    enum: HomeSectionType,
    required: true,
  })
  type: HomeSectionType;

  @Prop({ type: String })
  name: string;

  @Prop({ type: String })
  heading: string;

  @Prop({ type: String })
  subheading: string;

  @Prop({ type: [HeroSlideSchema] })
  heroImages: HeroSlide[];

  @Prop({ type: () => AboutSectionSchema })
  aboutDetails: AboutSection;

  @Prop({ type: [PosterCardItemSchema] })
  posterCards: PosterCardItem[];

  @Prop({ type: () => ctaLayoutSchema })
  ctaDetails: ctaLayout;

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