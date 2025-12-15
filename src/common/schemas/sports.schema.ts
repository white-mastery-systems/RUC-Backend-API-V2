import { Schema, Prop, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';


export enum sportType {
  VERSUS = 'versus',
  SCORE = 'score',
}
@Schema({
  collection: 'sports',
  timestamps: true,
  versionKey: false,
})
export class Sports extends Document {
  @Prop({ required: true })
  name: string; // e.g., "Tennis"

  @Prop({ type: Types.ObjectId, ref: 'SportsCategory', required: true })
  categoryId: Types.ObjectId; // Reference to Sports Category

  @Prop({ type: [{ type: Types.ObjectId, ref: 'TournamentFormat' }] })
  tournamentFormats?: Types.ObjectId[];
  // Array of references to tournament formats

  @Prop()
  rulesAndRegulations?: string;

  @Prop({ type: Boolean, default: true })
  isActive: boolean;

  @Prop({ type: Boolean, default: false })
  isDeleted: boolean;

  @Prop({ type: Boolean, default: false })
  cumulativePoints: boolean;

  @Prop({
    type: String,
    enum: Object.values(sportType),
    required: true
  })
  sportType: sportType;
}

export const SportsSchema = SchemaFactory.createForClass(Sports);