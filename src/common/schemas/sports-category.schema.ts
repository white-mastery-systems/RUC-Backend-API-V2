import { Schema, Prop, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ _id: true })
export class PlayerFormat {
  @Prop({ required: true })
  formatName: string; // e.g., "5v5", "Singles", "Doubles"

  @Prop({
    type: String,
    enum: ['Singles', 'Team'],
    required: true,
  })
  type: 'Singles' | 'Team';

  @Prop({ type: Number })
  memberCount: number
}

// Main Schema: SportsCategory
@Schema({
  collection: 'sports-categories',
  timestamps: true,
  versionKey: false,
})
export class SportsCategory extends Document {
  @Prop({ required: true })
  name: string; // e.g., "Racket Sports"

  @Prop()
  description?: string;

  @Prop({ type: [PlayerFormat], default: [] })
  playerFormats?: PlayerFormat[];
  // Array of objects like [{ formatName: "Singles", type: "Singles" }]

  @Prop({ type: Boolean, default: true })
  isActive: boolean;

  @Prop({ type: Boolean, default: false })
  isDeleted: boolean;

}

export const SportsCategorySchema = SchemaFactory.createForClass(SportsCategory);
