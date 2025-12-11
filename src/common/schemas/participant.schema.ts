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

const AgreementsSchema = SchemaFactory.createForClass(Agreements);

@Schema({_id: true})
 class ParticipantList {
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

  @Prop() tournamentName: string;


  @Prop({ type: Boolean, default: true })
  isActive: boolean;

  @Prop({ type: Boolean, default: false })
  isDeleted: boolean;

  @Prop({ type: [Types.ObjectId], ref: 'Tournament' }) categoriesId: Types.ObjectId[];
  
}
const ParticipantListSchema = SchemaFactory.createForClass(ParticipantList);

@Schema()
export class Participant extends Document {

  @Prop({ type: Types.ObjectId, ref: 'Tournament' }) tournamentId: Types.ObjectId;

  @Prop({ type: [ParticipantListSchema]  }) participantList: [ParticipantList];
}

export const ParticipantSchema = SchemaFactory.createForClass(Participant);