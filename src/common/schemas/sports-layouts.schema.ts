import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { Types, Document } from "mongoose";

export enum SectionType {
  HERO = 'hero',
  COUNTER = "counter",
  TOURNAMENT_DETAILS = 'tournament_details',
  PLAYER_LIST = 'player_list',
  ABOUT = 'about',
  HANDBOOK = 'handbook',
  SPONSORS = 'sponsors',
  PHOTO_GALLERY = 'photo_gallery',
  VIDEO_GALLERY = 'video_gallery',
  CTA_BAND = 'cta_band',
}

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

  @Prop({ type: String })
  primaryButtonText: string;

  @Prop({ type: String })
  primaryButtonLink: string;

  @Prop({ type: String })
  secondaryButtonText: string;

  @Prop({ type: String })
  secondaryButtonLink: string;

}

export const CounterSectionSchema = SchemaFactory.createForClass(CounterSection);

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


@Schema({ _id: false })
export class HandBook {
  @Prop({ required: true })
  heading: string; // e.g., "Plan Your Visit"

  @Prop()
  subHeading?: string; // e.g., "Everything you need for an unforgettable tournament experience"

  @Prop()
  description?: string; // e.g., "Your comprehensive guide covering schedules..."

  @Prop()
  imageUrl?: string; // e.g., image path for left image

  @Prop()
  handBookUrl?: string; // e.g., pdf path

  @Prop({ type: [String], default: [] })
  points: string[]; // bullet points list

  @Prop()
  buttonText?: string; // e.g., "Download Now"

  @Prop()
  buttonLink?: string; // e.g., download file link
}
const HandBookSchema = SchemaFactory.createForClass(HandBook);

@Schema({ _id: false })
export class TournamentDetails {

  @Prop({ type: String })
  primaryButtonText: string;

  @Prop({ type: String })
  primaryButtonLink: string;

  @Prop({ type: String })
  secondaryButtonText: string;

  @Prop({ type: String })
  secondaryButtonLink: string;

  @Prop()
  imageUrl?: string;

}
const TournamentDetailsSchema = SchemaFactory.createForClass(TournamentDetails);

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

}
const AboutSectionSchema = SchemaFactory.createForClass(AboutSection);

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
  primaryButtonText: string;

  @Prop({ type: String })
  primaryButtonLink: string;

  @Prop({ type: String })
  secondaryButtonText: string;

  @Prop({ type: String })
  secondaryButtonLink: string;
}
const CtaBandSchema = SchemaFactory.createForClass(CtaBand);

@Schema()
class LayoutsectionList {
  @Prop({
    type: String,
    enum: SectionType,
    required: true,
  })
  type: SectionType;

  @Prop({ type: String })
  name: string;

  @Prop({ type: () => [HeroSlideSchema] })
  heroImages: HeroSlide[];

  @Prop({ type: () => AboutSectionSchema })
  aboutDetails: AboutSection;

  @Prop({ type: () => HandBookSchema })
  handBookDetails: HandBook;

  @Prop({ type: () => TournamentDetailsSchema })
  tournamentDetails: TournamentDetails;

  @Prop({ type: () => CounterSectionSchema })
  counterDetails: CounterSection;

  @Prop({ type: () => CtaBandSchema })
  ctaBand: CtaBand;

  @Prop({ type: () => [VideoItemSchema], default: [] })
  videos: VideoItem[];

  @Prop({ type: () => [PhotoItemSchema], default: [] })
  photos: PhotoItem[];

  @Prop({ type: Number, required: true })
  rank: number;

  @Prop({ type: Boolean, default: false })
  isActive: boolean;
}
const LayoutsectionListSchema = SchemaFactory.createForClass(LayoutsectionList);

@Schema({
  collection: 'sport-layouts',
  timestamps: true,
  versionKey: false,
})
export class SportsLayout extends Document {

  @Prop({ type: String })
  name?: string;

  @Prop({ type: String })
  slugName?: string;

  @Prop({ type: String })
  description?: string;

  @Prop({ type: () => [LayoutsectionListSchema], default: [] })
  sectionList: LayoutsectionList[];

  @Prop({ type: Types.ObjectId, ref: 'admin-users', set: (id: string) => new Types.ObjectId(id) })
  sportId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'admin-users', set: (id: string) => new Types.ObjectId(id) })
  createdBy: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'admin-users', set: (id: string) => new Types.ObjectId(id) })
  updatedBy: Types.ObjectId;

  @Prop({ type: Boolean, default: false })
  isActive: boolean;

  @Prop({ type: Boolean, default: false })
  isDeleted: boolean;
}

export const SportsLayoutSchema = SchemaFactory.createForClass(SportsLayout);