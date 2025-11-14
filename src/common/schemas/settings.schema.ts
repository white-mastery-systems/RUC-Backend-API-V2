import { Schema, Prop, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

@Schema({
  collection: 'settings',
  timestamps: true,
  versionKey: false,
})
export class Settings extends Document {
  
  @Prop({ type: [{ type: String }] })
  sportSponsorTypes: string[];

  @Prop({ type: [{ type: String }] })
  sportPartnersTypes: string[];
}

export const SettingsSchema = SchemaFactory.createForClass(Settings);