import { Schema, Prop, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({
  collection: 'tournament-formats',
  timestamps: true,
  versionKey: false,
})
export class TournamentStructure extends Document {
  @Prop({ required: true })
  name: string; 
  // Example: "Single Elimination"

  @Prop()
  description?: string; 
  // Example: "Players are eliminated after one loss."

  @Prop({ type: Boolean, default: true })
  isActive: boolean;

  @Prop({ type: Boolean, default: false })
  isDeleted: boolean;
}

export const TournamentStructureSchema = SchemaFactory.createForClass(TournamentStructure);
