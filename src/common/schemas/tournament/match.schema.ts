import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import mongoose, { Document, Types } from 'mongoose';

export enum MatchStatus {
  SCHEDULED = 'scheduled',
  COMPLETED = 'completed',
  CANCELED = 'canceled',
  IN_PROGRESS = 'in_progress',
}

@Schema({ _id: false })
class MatchHistory {
  @Prop({ 
    type: String, 
    enum: ['scheduled', 'completed', 'canceled', 'in_progress'],
  })
  status: string;

  @Prop({ type: String })
  server?: string;

  @Prop({ type: Types.ObjectId, ref: 'Participant' })
  winner?: Types.ObjectId;
  
   @Prop({ type: Types.ObjectId, ref: 'admin user' })
  updatedBy: Types.ObjectId

  @Prop({ type: Date, default: Date.now })
  updatedAt: Date;

  @Prop({ type: Date })
  startTime: Date

  @Prop({ type: Date })
  EndTime: Date

  @Prop({ type: Date })
  resumeTime: Date

  @Prop({ type: Date })
  pauseTime: Date
}

@Schema({ _id: false })
class Set {
  @Prop({ type: Number, default: 0 })
  score: number;

  @Prop({ type: String })
  name: string;
}
@Schema()
export class pDetails {
  @Prop({ type: Types.ObjectId, required: true })
  participantId: Types.ObjectId;

  @Prop({ type: [Types.ObjectId], required: true })
  memberIds: Types.ObjectId[];

  @Prop({ type: String })
  teamName: string;

  @Prop({
    type: [Set],
    default: [{ score: 0 }],
    validate: {
      validator: (sets: Set[]) => sets.length > 0,
      message: 'At least one set is required'
    }
  })
  sets: Set[];
  
}
const pDetailsSchema = SchemaFactory.createForClass(pDetails);

// @Schema()
// export class ScoreParticipant {
//   @Prop({ type: Types.ObjectId, ref: 'Participant', required: true })
//   participantId: Types.ObjectId;

//   @Prop({ type: pDetailsSchema })  // optional team details
//   details?: pDetails;

//   @Prop({ type: Number })
//   score?: number;        // points

//   @Prop({ type: Number })
//   time?: number;         // seconds (race)

//   @Prop({ type: Number })
//   distance?: number;     // meters (long jump)

//   @Prop({ type: Number })
//   rank?: number;         // final position
// }

// export const ScoreParticipantSchema =
//   SchemaFactory.createForClass(ScoreParticipant);

@Schema({collection: 'match-round',
  timestamps: true,
  versionKey: false})
export class Match {
  
  @Prop({ type: Types.ObjectId, ref: 'Sports-category', required: true, index: true, set: (id: string) => new mongoose.Types.ObjectId(id) })
  participantCategoryId: Types.ObjectId

  @Prop({ type: Types.ObjectId, ref: 'Sports', required: true, index: true, set: (id: string) => new mongoose.Types.ObjectId(id) })
  sportId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Tournament', required: true, index: true, set: (id: string) => new mongoose.Types.ObjectId(id) })
  tournamentId: Types.ObjectId;  

  @Prop({ required: true })
  roundIdx: number;

  @Prop({ required: true })
  roundName: string;

  @Prop({ type: Number, required: true })
  matchIndex: number;

  @Prop({ type: Types.ObjectId })
  participant1: Types.ObjectId;

  @Prop({ type: Types.ObjectId })
  participant2: Types.ObjectId;

  @Prop({ type: pDetailsSchema })
  p1Details: pDetails;

  @Prop({ type: pDetailsSchema })
  p2Details: pDetails;

  @Prop({ type: String })
  participant1Status: string;

  @Prop({ type: String })
  participant2Status: string;

  @Prop({ 
    type: String, 
    enum: ['scheduled', 'completed', 'canceled', 'in_progress'], 
    default: 'scheduled' 
  })
  status: string;

  @Prop({ type: String })
  matchName: string;

  @Prop({ type: Date })
  date: Date;

  @Prop({ type: String })
  time: string; // e.g. "08:00 AM"

  @Prop({ type: Number })
  duration: number; // minutes

  @Prop({ type: Types.ObjectId, ref: 'Venue' })
  venue: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Court' })
  court: Types.ObjectId;

  @Prop({ type: Boolean, default: false })
  adjustSubsequentMatches: boolean;

  @Prop()
  openTime?: string;

  @Prop()
  closeTime?: string;

  @Prop({ type: Types.ObjectId, ref: 'Participant' })
  winner?: Types.ObjectId;

  @Prop({ type: Date })
  startTime: Date

  @Prop({ type: Date })
  EndTime: Date

  @Prop({ type: Date })
  resumeTime: Date

  @Prop({ type: Date })
  pauseTime: Date

  @Prop({ type: String })
  server?: string;

  // 🏃 Score-based participants (for matchType="score")
  // @Prop({
  //   type: [ScoreParticipantSchema],
  //   default: []
  // })
  // participant: ScoreParticipant[];

  @Prop({ type: [MatchHistory] })
  history: MatchHistory[];
}
export const MatchSchema = SchemaFactory.createForClass(Match);