import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';


@Schema()
export class pDetails {
  @Prop({ type: Types.ObjectId, required: true })
  participantId: Types.ObjectId;

  @Prop({ type: [Types.ObjectId], required: true })
  playerId: Types.ObjectId[];
}
 const pDetailsSchema = SchemaFactory.createForClass(pDetails);
@Schema()
export class MatchRound {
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

  @Prop({ type: String, default: 'Active' })
  participant1Status: string;

  @Prop({ type: String, default: 'Active' })
  participant2Status: string;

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

  @Prop({ type: Boolean, default: false })
  isStart: boolean
}

export const MatchRoundSchema = SchemaFactory.createForClass(MatchRound);

@Schema({_id: false})
export class Rounds {
  @Prop({ type: Number, required: true })
  roundNumber: number;

  @Prop({ type: Number, required: true })
  roundCount: number;
  
  @Prop({ type: [MatchRoundSchema], default: [] })
  matches: MatchRound[];

  @Prop({ type: Boolean, default: false })
  isCompleted: boolean;
}
const RoundsSchema = SchemaFactory.createForClass(Rounds);

@Schema({
  collection: 'matches',
  timestamps: true,
  versionKey: false,
})
export class Matches extends Document {
  @Prop({ type: String, required: true })
  playerFormatId: string;

  @Prop({ type: String, ref: 'Tournament', required: true })
  tournamentId: string;

  @Prop({ type: Number, required: true })
  roundCount: number;

  @Prop({ type: [RoundsSchema], default: [] })
  rounds: Rounds[];
}

export const MatchesSchema = SchemaFactory.createForClass(Matches);