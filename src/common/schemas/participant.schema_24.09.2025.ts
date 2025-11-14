import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

@Schema()
export class Agreements {
  @Prop({ required: true }) agreeToRules: boolean;
  @Prop({ required: true }) waiverConsent: boolean;
  @Prop({ required: true }) acceptRisks: boolean;
  @Prop({ required: true }) mediaUseConsent: boolean;
  @Prop({ required: true }) declareAccurate: boolean;
}

export const AgreementsSchema = SchemaFactory.createForClass(Agreements);

@Schema()
export class Participant extends Document {
  @Prop({ required: true }) firstName: string;
  @Prop({ required: true }) middleName: string;
  @Prop({ required: true }) lastName: string;
  @Prop({ required: true }) dateOfBirth: Date;
  @Prop({ required: true, enum: ['Male', 'Female', 'Other'] }) gender: string;
  @Prop({ required: true }) nationality: string;

  @Prop({ required: true }) passportNumber: string;
  @Prop() passportCopy: string;
  @Prop() passportPhoto: string;
  @Prop({ required: true }) tshirtSize: string;

  @Prop({ required: true }) email: string;
  @Prop({ required: true }) mobile: string;
  @Prop({ required: true }) whatsapp: string;

  @Prop({ required: true }) address: string;

  @Prop({ required: true }) emergencyContactName: string;
  @Prop({ required: true }) emergencyContactNumber: string;

  @Prop({ required: true }) duprRating: string;
  @Prop({ required: true }) pwrRanking: string;

  @Prop({ required: true }) experienceLevel: string;
  @Prop({ required: true }) yearsOfExperience: string;

  @Prop({ required: true }) lastTournamentName: string;
  @Prop({ required: true }) tournamentCountry: string;
  @Prop({ required: true }) tournamentCity: string;
  @Prop({ required: true }) tournamentResults: string;

  @Prop({ type: AgreementsSchema, required: true })
  agreements: Agreements;

  @Prop() signatureFile: string;

  @Prop({ type: [{ type: Types.ObjectId, ref: 'Tournament' }]  }) tournamentId: Types.ObjectId[];
  @Prop({ type: [{ type: Types.ObjectId, ref: 'Format Id' }]  }) formatId: Types.ObjectId[];

    @Prop({ type: Boolean, default: true })
  isActive: boolean;

  @Prop({ type: Boolean, default: false })
  isDeleted: boolean;
}

export const ParticipantSchema = SchemaFactory.createForClass(Participant);
