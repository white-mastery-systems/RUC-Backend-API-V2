import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

@Schema()
export class Agreements {
  @Prop() agreeToRules: boolean;
  @Prop() waiverConsent: boolean;
  @Prop() acceptRisks: boolean;
  @Prop() mediaUseConsent: boolean;
  @Prop() declareAccurate: boolean;
}

export const AgreementsSchema = SchemaFactory.createForClass(Agreements);


@Schema()
export class SportInfo {
  @Prop({ type: Types.ObjectId, ref: 'ParticipantCategory' })
  participantCategoryId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Tournament' })
  tournamentId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'sport' })
  sportId: Types.ObjectId;

  @Prop({ default: 0 }) totalMatch: number;
  @Prop({ default: 0 }) win: number;
  @Prop({ default: 0 }) lose: number;
  @Prop({ default: false }) registered: boolean;
  @Prop({ default: false }) selected: boolean;
  @Prop({ default: 0 }) points: number;
  @Prop() passportCopy: string;
  @Prop() passportPhoto: string;
  @Prop() signatureFile: string;
}
export const SportInfoSchema = SchemaFactory.createForClass(SportInfo);

@Schema({collection: 'participant-v1',
  timestamps: true,
  versionKey: false})
export class Participantv1 extends Document {
  @Prop() firstName: string;
  @Prop() middleName: string;
  @Prop() lastName: string;
  @Prop() dateOfBirth: Date;
  @Prop({ required: true, enum: ['Male', 'Female', 'Other'] }) gender: string;
  @Prop() nationality: string;

  @Prop() passportNumber: string;
  @Prop() passportCopy: string;
  @Prop() passportPhoto: string;
  @Prop() tshirtSize: string;

  @Prop() email: string;
  @Prop() mobile: string;
  @Prop() whatsapp: string;

  @Prop() address: string;

  @Prop() emergencyContactName: string;
  @Prop() emergencyContactNumber: string;

  @Prop() duprRating: string;
  @Prop() pwrRanking: string;

  @Prop() experienceLevel: string;
  @Prop() yearsOfExperience: string;

  @Prop() lastTournamentName: string;
  @Prop() tournamentCountry: string;
  @Prop() tournamentCity: string;
  @Prop() tournamentResults: string;

  @Prop({ type: AgreementsSchema })
  agreements: Agreements;

  @Prop() signatureFile: string;

  @Prop({ type: [{ type: Types.ObjectId, ref: 'Tournament' }] }) tournamentId: Types.ObjectId[];
  @Prop({ type: [{ type: Types.ObjectId, ref: 'Format Id' }] }) formatId: Types.ObjectId[];

  @Prop({ type: Boolean, default: true })
  isActive: boolean;

  @Prop({ type: Boolean, default: false })
  isDeleted: boolean;
  
  @Prop({ type: [{ type: Types.ObjectId, ref: 'Sport' }] })
  sportId: Types.ObjectId[];

  @Prop({ type: [SportInfoSchema] })
  sport: SportInfo[];
}

export const Participantv1Schema = SchemaFactory.createForClass(Participantv1);
