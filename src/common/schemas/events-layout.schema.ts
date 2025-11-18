import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { Types, Document } from "mongoose";

export enum EventSectionType {
  HERO = 'hero',
  EVENT_DETAILS = 'event_details',
  SPONSORS = 'sponsors',
  PHOTO_GALLERY = 'photo_gallery',
  VIDEO_GALLERY = 'video_gallery',
  CTA_BAND = 'cta_band',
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
  videoUrl: string;

  @Prop({ type: String })
  thumbnailUrl?: string;

  @Prop({ type: Number, default: 0 })
  duration?: number; // in seconds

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

@Schema({ timestamps: true })
class CtaBand {
  @Prop({ type: String, required: true })
  heading: string; // e.g. "Join the Championship Today!"

  @Prop({ type: String })
  subheading?: string; // e.g. "Be part of the ultimate competition"

  @Prop({ type: String })
  backgroundImage?: string; // banner image URL

  @Prop({ type: String })
  backgroundColor?: string;

  @Prop({ type: String })
  primaryButtonText: string;

  @Prop({ type: String })
  primaryButtonLink: string;

  @Prop({ type: String })
  secondaryButtonText: string;

  @Prop({ type: String })
  secondaryButtonLink: string;
}
const CtaBandSchema = SchemaFactory.createForClass(CtaBand);

@Schema({ _id: false })
export class EventDay {
  @Prop({ required: true })
  date: string; // "26 September 2025"

  @Prop({ required: true })
  time: string; // "9:30 PM"

  @Prop({ required: true })
  name: string; // "RUC Music Festival"

  @Prop({ required: true })
  day: number; // 1, 2, 3

  @Prop({ required: true })
  imageUrl: string; // path/url to performers image

  @Prop()
  description?: string; // optional description for this day
}
export const EventDaySchema = SchemaFactory.createForClass(EventDay);

@Schema()
export class EventDetails {
  @Prop({ required: true })
  heading: string; // "MUSIC FESTIVAL"

  @Prop()
  description?: string; // "Get ready for a spectacular three-day..."

  @Prop({ type: [EventDaySchema], default: [] })
  eventDays: EventDay[];
}
export const EventDetailsSchema = SchemaFactory.createForClass(EventDetails);


@Schema()
export class SponsorDetails {
  @Prop({ required: true })
  heading: string; // "MUSIC FESTIVAL"

  @Prop()
  description?: string; // "Get ready for a spectacular three-day..."

  @Prop({ type: String })
  logoUrl: string;
}
export const SponsorDetailsSchema = SchemaFactory.createForClass(SponsorDetails);


@Schema({ timestamps: true })
export class Location {
  @Prop({ required: true })
  name: string;

  @Prop({ required: true })
  address: string;

  @Prop({ required: true })
  email: string;

  @Prop({ type: String, required: true })
  locationUrl: string;

}
export const LocationSchema = SchemaFactory.createForClass(Location);


@Schema()
class sectionList {
  @Prop({
    type: String,
    enum: EventSectionType,
    required: true,
  })
  type: EventSectionType;

  @Prop({ type: String })
  name: string;

  @Prop({ type: [HeroSlideSchema] })
  heroImages: HeroSlide[];

  @Prop({ type: EventDetailsSchema })
  eventDetails: EventDetails;

  @Prop({ type: SponsorDetailsSchema })
  sponsorDetails: SponsorDetails

  @Prop({ type: CtaBandSchema })
  ctaBand: CtaBand

  @Prop({ type: LocationSchema })
  location: Location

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
  collection: 'event-layouts',
  timestamps: true,
  versionKey: false,
})
export class EventsLayout extends Document {

  @Prop({ type: String })
  name?: string;

  @Prop({ type: String })
  slugName?: string;

  @Prop({ type: String })
  description?: string;

  @Prop({ type: [sectionListSchema], default: [] })
  sectionList: sectionList[];

  @Prop({ type: Types.ObjectId, ref: 'admin-users', set: (id: string) => new Types.ObjectId(id) })
  eventId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'admin-users', set: (id: string) => new Types.ObjectId(id) })
  createdBy: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'admin-users', set: (id: string) => new Types.ObjectId(id) })
  updatedBy: Types.ObjectId;

  @Prop({ type: Boolean, default: false })
  isActive: boolean;

  @Prop({ type: Boolean, default: false })
  isDeleted: boolean;
}

export const EventsLayoutSchema = SchemaFactory.createForClass(EventsLayout);