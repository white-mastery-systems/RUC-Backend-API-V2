import { Schema, Prop, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { sportType } from '../sports.schema';


export enum scoreType {
  TIME = 'time',
  HEIGHT = 'height',
  DISTANCE = 'distance',
}

export enum TournamentStructureType {
  SINGLE_ELIMINATION = 'single_elimination',
  DOUBLE_ELIMINATION = 'double_elimination',
  ROUND_ROBIN = 'round_robin',
  LEADERBOARD = 'leaderboard',
}

// Enums for better type safety
export enum TournamentStatus {
    DRAFT = 'Draft',
    PUBLISHED = 'Published',
    ACTIVE = 'Active',
    COMPLETED = 'Completed',
    CANCELLED = 'Cancelled',
    POSTPONED = 'Postponed',
}

export enum RegistrationStatus {
    OPEN = 'Open',
    CLOSED = 'Closed',
    FULL = 'Full',
    UPCOMING = 'Upcoming',
}

export enum FormatStage {
    SINGLE = 'single',
    MULTIPLE = 'multiple',
}

@Schema({ _id: true })
export class SponsorImage {
    @Prop({ required: true })
    name: string;

    @Prop()
    logo?: string;

    @Prop()
    website?: string;

    @Prop()
    status: boolean;
}

@Schema({ _id: false })
export class SponsorInfo {
  @Prop({ type: String })
  type: string;

  @Prop({ type: Number })
  rank: number;

  @Prop({
    type: [
      SponsorImage
    ],
    default: [],
  })
  images: SponsorImage[];
}
export const SponsorInfoSchema = SchemaFactory.createForClass(SponsorInfo);

// @Schema({ _id: true })
// export class ParticipantList {
//     @Prop({ type: [Types.ObjectId], required: true })
//     ids: Types.ObjectId[]; // Reference to SportsCategory.playerFormats[i]._id

//     @Prop({ type: Boolean, default: false })
//     selected: boolean

//     @Prop({ type: Boolean, default: false })
//     scheduled: boolean
// }


// @Schema({ _id: false })
// export class ParticipantCategory {
//     @Prop({ type: Types.ObjectId, required: true })
//     FormatId: Types.ObjectId; // Reference to SportsCategory.playerFormats[i]._id

//     @Prop()
//     name: string; // e.g., "Men's Singles", "Women's Doubles", "Mixed Doubles"

//     @Prop({ type: Number })
//     rounds?: number;

//     @Prop({type: [ParticipantList] , default: [] })
//     participant: ParticipantList[]
// }

@Schema({ _id: false })
export class SubLocation {
    @Prop({ required: true })
    name: string; // e.g., "Court 1", "Field A", "Arena 2"

    @Prop()
    description?: string;

    @Prop({ type: Number })
    capacity?: number;
}


@Schema({ _id: false })
export class Venue {
    @Prop({ required: true })
    mainLocation: string; // Main venue name/address

    @Prop()
    venueDetails?: string; // Description of venue, facilities, parking, etc.

    @Prop({ type: Boolean, default: false })
    hasCourts: boolean; // Enable/disable sub-locations

    @Prop({ type: [SubLocation], default: [] })
    subLocations: SubLocation[]; // Courts/Fields within this venue
}

@Schema({ _id: false })
export class ScheduleInfo {
    @Prop({ type: Date, required: true })
    startDate: Date;

    @Prop({ type: Date, required: true })
    endDate: Date;

    @Prop({ required: true })
    timezone: string;

    @Prop()
    scheduleDescription?: string;

    @Prop()
    scheduleFileUrl?: string; // Uploaded schedule file
}


@Schema({ _id: false })
export class RegistrationSettings {
    @Prop({ type: Date, required: true })
    startDate: Date;

    @Prop({ type: Date, required: true })
    endDate: Date;

    @Prop({ type: Number, default: 0 })
    entryFee: number;

    @Prop({ type: Number, default: 0 })
    maxParticipants: number;

    @Prop()
    eligibilityCriteria?: string;
}


@Schema({ _id: false })
export class MediaAssets {
    @Prop()
    bannerImage?: string; // URL or file path

    @Prop()
    logo?: string; // URL or file path

    @Prop()
    livestreamUrl?: string;
}


@Schema({ _id: false })
export class TournamentRules {
    @Prop()
    generalRules?: string;

    @Prop()
    rulebookUrl?: string; // Link to detailed rulebook
}


@Schema()
export class StageDetails {

    @Prop({
        type: String,
        enum: Object.values(TournamentStructureType),
        default: FormatStage.SINGLE,
    })
    tournamentStructure: TournamentStructureType;

    @Prop({ type: Number, default: 1, min: 1, max: 2 })
    numberofLegs: number;

    @Prop({ type: Number, default: 1 })
    group: number;
}
export const StageDetailsSchema = SchemaFactory.createForClass(StageDetails);



// Main Tournament Schema
@Schema({
    collection: 'tournaments',
    timestamps: true,
    versionKey: false,
})
export class Tournament extends Document {
    // Basic Information
    @Prop({ required: true, trim: true, index: true })
    name: string;

    @Prop()
    shortName?: string; // For display purposes

    @Prop()
    description?: string;

    @Prop()
    tagline?: string; // Short catchy description

    // Sport and Format References
    @Prop({ type: Types.ObjectId, ref: 'SportsCategory', required: true, index: true })
    sportsCategoryId: Types.ObjectId;

    @Prop({ type: Types.ObjectId, ref: 'Sports', required: true, index: true })
    sportsId: Types.ObjectId;

    @Prop({ type: [Types.ObjectId], required: true })
    participantCategoryId: Types.ObjectId[];

    @Prop()
    matchDuration?: string; // e.g., "Best of 3 sets", "90 minutes"

    // Prize Information
    @Prop({ type: Boolean, default: false })
    hasPrizePool: boolean;

    @Prop()
    prize?: string; // e.g., "Best of 3 sets", "90 minutes"

    // Venue Information
    @Prop({ type: [Venue], required: true })
    venues: Venue[]; // Array of tournament venues

    // Schedule Information
    @Prop({ type: ScheduleInfo, required: true })
    schedule: ScheduleInfo;

    // Registration Information
    @Prop({ type: RegistrationSettings, required: true })
    registration: RegistrationSettings;

    // Media and Assets
    @Prop({ type: MediaAssets })
    mediaAssets?: MediaAssets;

    // Rules and Guidelines
    @Prop({ type: TournamentRules })
    rules?: TournamentRules;

    // Sponsors
    @Prop({ type: [SponsorInfo], default: [] })
    sponsors: SponsorInfo[];

    // partner
    @Prop({ type: [SponsorInfo], default: [] })
    partners: SponsorInfo[];

    // Status and Progress
    @Prop({
        type: String,
        enum: Object.values(TournamentStatus),
        default: TournamentStatus.ACTIVE,
        index: true,
    })
    status: TournamentStatus;

    @Prop({
        type: String,
        enum: Object.values(RegistrationStatus),
        default: RegistrationStatus.OPEN,
    })
    registrationStatus: RegistrationStatus;

    @Prop({ type: Number, default: 0, min: 0, max: 100 })
    progress: number;

    @Prop({ type: Number, default: 2, min: 2 })
    participantCount: number;

    // System fields
    @Prop({ type: Boolean, default: true })
    isActive: boolean;

    @Prop({ type: Boolean, default: false })
    isDeleted: boolean;

    @Prop({
        type: String,
        enum: Object.values(FormatStage),
        default: FormatStage.SINGLE,
    })
    stage: FormatStage;

    @Prop({ type: [StageDetails], default: [] })
    stageDetails: StageDetails[]

    @Prop({
        type: String,
        enum: Object.values(sportType),
        required: true
    })
    sportType: sportType;

    @Prop({
        type: String,
        enum: Object.values(scoreType),
    })
    scoreType: scoreType;

    @Prop({ type: Number })
    winnerCount:number
}

export const TournamentSchema = SchemaFactory.createForClass(Tournament);

// Indexes for better query performance
TournamentSchema.index({ name: 'text', description: 'text', tagline: 'text' });
TournamentSchema.index({ 'schedule.startDate': 1, status: 1 });
TournamentSchema.index({ 'venue.city': 1, 'venue.state': 1 });
TournamentSchema.index({ createdAt: -1 });
TournamentSchema.index({ isFeatured: -1, status: 1, 'schedule.startDate': 1 });