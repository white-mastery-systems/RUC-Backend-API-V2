import { Schema, Prop, SchemaFactory } from '@nestjs/mongoose';
import mongoose, { Document, Types } from 'mongoose';

@Schema({ _id: true })
export class ParticipantList {
    @Prop({ type: [Types.ObjectId] })
    memberIds: Types.ObjectId[];
    
    @Prop({ type: String })
    teamName: string;
    
    @Prop({ type: String })
    teamlogo: string;

    @Prop({ type: Number, default: 0 })
    totalMatch: number;

    @Prop({ type: Number, default: 0 })
    win: number;

    @Prop({ type: Number, default: 0 })
    lose: number

    @Prop({ type: Boolean, default: false })
    selected: boolean

    @Prop({ type: Number })
    winnerRank: number;

    @Prop({ type: Boolean, default: false })
    scheduled: boolean
}


@Schema({
  collection: 'tournament-participant',
  timestamps: true,
  versionKey: false,
})
export class tournamentParticipant extends Document {

  @Prop({ type: Types.ObjectId, ref: 'Sports', required: true, index: true, set: (id: string) => new mongoose.Types.ObjectId(id) })
  sportId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Tournament', required: true, index: true, set: (id: string) => new mongoose.Types.ObjectId(id) })
  tournamentId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Sports-category', required: true, index: true, set: (id: string) => new mongoose.Types.ObjectId(id) })
  participantCategoryId: Types.ObjectId;

  @Prop({type: [ParticipantList] , default: [] })
  participant: ParticipantList[]

  @Prop({type: Number })
  playerCount: number;

  @Prop({type: Boolean })
  isSchedule: boolean

}

export const tournamentParticipantSchema = SchemaFactory.createForClass(tournamentParticipant);