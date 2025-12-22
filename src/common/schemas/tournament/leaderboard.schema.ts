import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import mongoose, { Document, Types } from 'mongoose';
import { scoreType } from './tournaments.schema';
import { MatchStatus } from './match.schema';

@Schema({ _id: false })
export class Set {

  @Prop({ type: Number })
  score?: number; // optional generic

  // ONLY ONE based on scoreType
  @Prop() time?: number;
  @Prop() distance?: number;
  @Prop() height?: number;

  @Prop() name?: string; // Attempt 1, Attempt 2

  @Prop() rank?: number;
}

@Schema({ collection: 'leaderboard', timestamps: true, versionKey: false })
export class Leaderboard {

  @Prop({ type: Types.ObjectId, ref: 'Tournament', required: true, index: true })
  tournamentId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Sports', required: true, index: true })
  sportId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'ParticipantCategory', required: true })
  participantCategoryId: Types.ObjectId;

  @Prop({ enum: scoreType, required: true })
  scoreType: scoreType;

  @Prop({ type: Types.ObjectId, ref: 'Participant', required: true })
  participantId: Types.ObjectId;

  @Prop({ type: [Types.ObjectId] })
  memberIds?: Types.ObjectId[];

  // 🔹 FINAL RESULT (only one used)
  @Prop() time?: number;        // 100m
  @Prop() distance?: number;    // Long jump
  @Prop() height?: number;      // High jump

  @Prop()
  rank?: number;

  @Prop({ type: Number })
  winnerRank: number;

  // 🔹 Attempts (only for jump events)
  @Prop({ type: [Set], default: [] })
  sets?: Set[];

    @Prop({
      type: String,
      enum: Object.values(MatchStatus),
      default: MatchStatus.GENERATED
    })
    status: MatchStatus;
}
export const LeaderboardSchema = SchemaFactory.createForClass(Leaderboard);