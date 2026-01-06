import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { Types, Document } from "mongoose";

export enum EventSectionType {
  HERO = 'hero',
  COUNTER = "counter",
  EVENT_DETAILS = 'event_details',
  ABOUT = 'about',
  SPONSORS = 'sponsors',
  PHOTO_GALLERY = 'photo_gallery',
  VIDEO_GALLERY = 'video_gallery',
  CTA_BAND = 'cta_band',
  POSTER_CARDS = 'poster_cards'
}

//hero slider section
@Schema({ _id: true })
export class HeroSlide {
  @Prop({ required: true })
  desktopImage: string;

  @Prop({ required: true })
  mobileImage: string;

  @Prop()
  heading?: string;

  @Prop()
  subheading?: string;

  @Prop()
  primaryButtonText: string;

  @Prop()
  primaryButtonLink: string;

  @Prop()
  secondaryButtonText: string;

  @Prop()
  secondaryButtonLink: string;

  @Prop()
  tertiaryButtonText: string;

  @Prop()
  tertiaryButtonLink: string;

  @Prop()
  rank: number;
}
export const HeroSlideSchema = SchemaFactory.createForClass(HeroSlide);

//counter section
@Schema({ _id: false })
export class CounterSection {
  @Prop({ required: true })
  heading: string;

  @Prop()
  subHeading?: string;

  @Prop()
  startDate?: Date;

  @Prop()
  endDate?: Date;

  @Prop()
  primaryButtonText: string;

  @Prop()
  primaryButtonLink: string;

  @Prop()
  secondaryButtonText: string;

  @Prop()
  secondaryButtonLink: string;
}
export const CounterSectionSchema = SchemaFactory.createForClass(CounterSection);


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

  @Prop({ type: Number })
  rank: number;
}

export const PosterCardItemSchema = SchemaFactory.createForClass(PosterCardItem);

//event details section
@Schema({ _id: false })
export class EventDetails {
  @Prop()
  primaryButtonText: string;

  @Prop()
  primaryButtonLink: string;

  @Prop()
  secondaryButtonText: string;

  @Prop()
  secondaryButtonLink: string;

  @Prop()
  imageUrl?: string;
}
export const EventDetailsSchema = SchemaFactory.createForClass(EventDetails);

//About section
@Schema({ _id: false })
export class AboutSection {
  @Prop()
  title?: string;

  @Prop()
  description?: string;

  @Prop()
  primaryButtonText: string;

  @Prop()
  primaryButtonLink: string;

  @Prop()
  secondaryButtonText: string;

  @Prop()
  secondaryButtonLink: string;
}
export const AboutSectionSchema = SchemaFactory.createForClass(AboutSection);

//sponsors section
@Schema({ _id: false })
export class SponsorsSection {
  @Prop()
  heading?: string;

  @Prop()
  description?: string;

  @Prop()
  logoUrl?: string;
}
export const SponsorsSectionSchema = SchemaFactory.createForClass(SponsorsSection);

//photo gallery section
@Schema({ _id: true })
export class PhotoItem {
  @Prop({ required: true })
  title: string;

  @Prop({ required: true })
  imageUrl: string;

  @Prop()
  caption?: string;

  @Prop({ required: true })
  rank: number;
}
export const PhotoItemSchema = SchemaFactory.createForClass(PhotoItem);

//video gallery section
@Schema({ _id: true })
export class VideoItem {
  @Prop({ required: true })
  title: string;

  @Prop({ required: true })
  videoUrl: string;

  @Prop()
  thumbnailUrl?: string;

  @Prop({ default: 0 })
  duration?: number;

  @Prop({ required: true })
  rank: number;
}
export const VideoItemSchema = SchemaFactory.createForClass(VideoItem);

//cta band section
@Schema({ timestamps: true, _id: false })
export class CtaBand {
  @Prop({ required: true })
  heading: string;

  @Prop()
  subheading?: string;

  @Prop()
  backgroundImage?: string;

  @Prop()
  primaryButtonText: string;

  @Prop()
  primaryButtonLink: string;

  @Prop()
  secondaryButtonText: string;

  @Prop()
  secondaryButtonLink: string;
}
export const CtaBandSchema = SchemaFactory.createForClass(CtaBand);

//Main Section List
@Schema({ _id: true })
export class LayoutsectionList {
  @Prop({
    type: String,
    enum: EventSectionType,
    required: true,
  })
  type: EventSectionType;

  @Prop()
  name: string;

  @Prop()
  heading: string;

  @Prop()
  subHeading: string;

  @Prop({ type: [HeroSlideSchema], default: [] })
  heroImages: HeroSlide[];

  @Prop({ type: CounterSectionSchema })
  counterDetails: CounterSection;

  @Prop({ type: [PosterCardItemSchema] })
  posterCards: PosterCardItem[];

  @Prop({ type: EventDetailsSchema })
  eventDetails: EventDetails;

  @Prop({ type: AboutSectionSchema })
  aboutDetails: AboutSection;

  @Prop({ type: SponsorsSectionSchema })
  sponsorsDetails: SponsorsSection;

  @Prop({ type: [PhotoItemSchema], default: [] })
  photos: PhotoItem[];

  @Prop({ type: [VideoItemSchema], default: [] })
  videos: VideoItem[];

  @Prop({ type: CtaBandSchema })
  ctaBand: CtaBand;

  @Prop({ required: true })
  rank: number;

  @Prop({ default: false })
  isActive: boolean;
}
export const LayoutsectionListSchema = SchemaFactory.createForClass(LayoutsectionList);

//Main Root Document
@Schema({
  collection: 'event-layouts',
  timestamps: true,
  versionKey: false,
})
export class EventsLayout extends Document {
  @Prop()
  name?: string;

  @Prop()
  slugName?: string;

  @Prop()
  description?: string;

  @Prop({ type: [LayoutsectionListSchema], default: [] })
  sectionList: LayoutsectionList[];

  @Prop({ type: Types.ObjectId, ref: 'admin-users', set: (id: string) => new Types.ObjectId(id) })
  eventId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'admin-users', set: (id: string) => new Types.ObjectId(id) })
  createdBy: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'admin-users', set: (id: string) => new Types.ObjectId(id) })
  updatedBy: Types.ObjectId;

  @Prop({ default: false })
  isActive: boolean;

  @Prop({ default: false })
  isDeleted: boolean;

  @Prop()
  logo?: string;
 
  @Prop()
  primaryColor?: string;
 
  @Prop()
  secondaryColor?: string;
}
export const EventsLayoutSchema = SchemaFactory.createForClass(EventsLayout);
