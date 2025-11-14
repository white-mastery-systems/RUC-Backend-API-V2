import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export enum MatchStatus {
  SCHEDULED = 'scheduled',
  LIVE = 'live',
  COMPLETED = 'completed',
}

@Schema({ _id: false })
class Set {
  @Prop({ type: Number, default: 0 })
  score: number;
}

@Schema({ _id: false })
class ParticipantMatch {
  // tournament >  participant category > participant > _id
  @Prop({ type: Types.ObjectId, ref: 'Participant', required: true })
  participantId: Types.ObjectId;

  @Prop({ type: [String], required: true })
  playerId: string[];

  // Always at least 1 set
  @Prop({
    type: [Set],
    default: [{ score: 0 }],
    validate: {
      validator: (sets: Set[]) => sets.length > 0,
      message: 'At least one set is required'
    }
  })
  sets: Set[];

  @Prop({
    type: String,
    enum: ['none', 'forfeit', 'disqualify', 'injury'],
    default: 'none'
  })
  penalty: string;
}

@Schema({ _id: false })
class MatchHistory {
  @Prop({ type: ParticipantMatch })
  participant1: ParticipantMatch;

  @Prop({ type: ParticipantMatch })
  participant2: ParticipantMatch;

  @Prop({ type: String, enum: MatchStatus })
  matchStatus: MatchStatus;

  @Prop({ type: String })
  server?: string;

  // @Prop({ type: String })
  // court?: string;

  // @Prop({ type: String })
  // referee?: string;

  // @Prop({ type: String })
  // notes?: string;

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

@Schema({
  collection: 'live-matches',
  timestamps: true,
  versionKey: false,
})
export class LiveMatches extends Document {
  @Prop({ type: Types.ObjectId, ref: 'Tournament', required: true })
  tournamentId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, required: true })
  playerFormatId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, required: true })
  matchId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, required: true })
  roundId: Types.ObjectId;

  @Prop({ type: ParticipantMatch, required: true })
  participant1: ParticipantMatch;

  @Prop({ type: ParticipantMatch, required: true })
  participant2: ParticipantMatch;

  @Prop({
    type: String,
    enum: MatchStatus,
    default: MatchStatus.SCHEDULED
  })
  matchStatus: MatchStatus;

  @Prop({ type: String })
  server?: string;

  @Prop({ type: String })
  court?: string;

  @Prop({ type: String })
  referee?: string;

  @Prop({ type: String })
  notes?: string;

  @Prop({ type: Types.ObjectId, ref: 'Participant' })
  winner?: Types.ObjectId;

  @Prop({ type: [MatchHistory] })
  history: MatchHistory[];

  @Prop({ type: Date })
  startTime: Date

  @Prop({ type: Date })
  EndTime: Date

  @Prop({ type: Date })
  resumeTime: Date

  @Prop({ type: Date })
  pauseTime: Date
}

export const LiveMatchesSchema = SchemaFactory.createForClass(LiveMatches);

