import { Exclude, Expose } from 'class-transformer';

@Exclude()
export class TournamentCategoryResponseDto {

  @Expose()
  sportId: string;

  @Expose()
  tournamentId: string;

  @Expose()
  participantCategoryId: string;

  @Expose()
  playerCount: number;

  @Expose()
  isSchedule: boolean;

  @Expose()
  categoryName: string;
}
