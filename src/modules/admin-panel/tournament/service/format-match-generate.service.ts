import { Injectable } from '@nestjs/common';
import { Types } from 'mongoose';
import { Match } from 'src/common/schemas/tournament/match.schema';

@Injectable()
export class MatchRoundsService {
  /**
   * Generate rounds based on tournament format
   */
  generateRounds(format: string, participants: Types.ObjectId[], tournamentId: Types.ObjectId, sportId: Types.ObjectId, participantCategoryId: Types.ObjectId) {
    switch (format.toLowerCase()) {
      case 'single elimination':
        return this.generateSingleElimination(participants, tournamentId, sportId, participantCategoryId);
      case 'double elimination':
        return this.generateDoubleElimination(participants, tournamentId, sportId, participantCategoryId);
      case 'round robin':
        return this.generateRoundRobin(participants, tournamentId, sportId, participantCategoryId);
      case 'group stage + knockout':
        return this.generateGroupStageKnockout(participants, tournamentId, sportId, participantCategoryId);
      case 'swiss system':
        return this.generateSwissSystem(participants, tournamentId, sportId, participantCategoryId);
      case 'league format':
        return this.generateLeagueFormat(participants, tournamentId, sportId, participantCategoryId);
      case 'leaderboard format':
        return this.generateLeaderboardFormat(participants, tournamentId, sportId, participantCategoryId);
      case 'heats / qualifiers':
        return this.generateHeatsFormat(participants, tournamentId, sportId, participantCategoryId);
      case 'time trials':
        return this.generateTimeTrials(participants, tournamentId, sportId, participantCategoryId);
      case 'points race / series':
        return this.generatePointsSeries(participants, tournamentId, sportId, participantCategoryId);
      case 'team league + playoffs':
        return this.generateLeaguePlayoffs(participants, tournamentId, sportId, participantCategoryId);
      case 'heats + finals':
        return this.generateHeatsFinals(participants, tournamentId, sportId, participantCategoryId);
      default:
        throw new Error('Invalid format');
    }
  }

  /** ---------------- 🏆 1. Single Elimination ---------------- */
  private generateSingleElimination(participants: Types.ObjectId[], tournamentId, sportId, participantCategoryId) {
    const matches: Partial<Match>[] = [];
    let roundIdx = 1;
    let roundParticipants = [...participants];
    while (roundParticipants.length > 1) {
      const roundMatches: Partial<Match>[] = [];
      for (let i = 0; i < roundParticipants.length; i += 2) {
        roundMatches.push({
          tournamentId,
          sportId,
          participantCategoryId,
          roundIdx,
          roundName: this.getRoundName(roundIdx, roundParticipants.length),
          matchIndex: i / 2 + 1,
          participant1: roundParticipants[i],
          participant2: roundParticipants[i + 1],
          status: 'scheduled',
        });
      }
      matches.push(...roundMatches);
      roundParticipants = roundMatches.map(() => new Types.ObjectId()); // simulate winners
      roundIdx++;
    }
    return matches;
  }

  /** ---------------- 🏆 2. Double Elimination ---------------- */
  private generateDoubleElimination(participants: Types.ObjectId[], tournamentId, sportId, participantCategoryId) {
    // Simplified version with winners/losers brackets
    const winnerBracket = this.generateSingleElimination(participants, tournamentId, sportId, participantCategoryId);
    const loserBracket = winnerBracket.map(m => ({ ...m, roundName: `Losers ${m.roundName}` }));
    return [...winnerBracket, ...loserBracket];
  }

  /** ---------------- ⚽ 3. Round Robin ---------------- */
  private generateRoundRobin(participants: Types.ObjectId[], tournamentId, sportId, participantCategoryId) {
    const matches: Partial<Match>[] = [];
    let roundIdx = 1;
    for (let i = 0; i < participants.length - 1; i++) {
      for (let j = i + 1; j < participants.length; j++) {
        matches.push({
          tournamentId,
          sportId,
          participantCategoryId,
          roundIdx,
          roundName: `Round ${roundIdx}`,
          matchIndex: matches.length + 1,
          participant1: participants[i],
          participant2: participants[j],
          status: 'scheduled',
        });
      }
      roundIdx++;
    }
    return matches;
  }

  /** ---------------- ⚽ 4. Group Stage + Knockout ---------------- */
  private generateGroupStageKnockout(participants: Types.ObjectId[], tournamentId, sportId, participantCategoryId) {
    const groupSize = 4;
    const groups = this.chunkArray(participants, groupSize);
    const groupMatches = groups.flatMap((group, idx) =>
      this.generateRoundRobin(group, tournamentId, sportId, participantCategoryId)
        .map(m => ({ ...m, roundName: `Group ${idx + 1}` })),
    );
    const topTeams = groups.map(() => new Types.ObjectId()); // simulate qualified
    const knockoutMatches = this.generateSingleElimination(topTeams, tournamentId, sportId, participantCategoryId);
    return [...groupMatches, ...knockoutMatches];
  }

  /** ---------------- ⚙️ 5. Swiss System ---------------- */
  private generateSwissSystem(participants: Types.ObjectId[], tournamentId, sportId, participantCategoryId) {
    const rounds = Math.ceil(Math.log2(participants.length)) + 1;
    const matches: Partial<Match>[] = [];
    for (let i = 1; i <= rounds; i++) {
      const shuffled = [...participants].sort(() => Math.random() - 0.5);
      for (let j = 0; j < shuffled.length; j += 2) {
        matches.push({
          tournamentId,
          sportId,
          participantCategoryId,
          roundIdx: i,
          roundName: `Round ${i}`,
          matchIndex: j / 2 + 1,
          participant1: shuffled[j],
          participant2: shuffled[j + 1],
          status: 'scheduled',
        });
      }
    }
    return matches;
  }

  /** ---------------- ⚽ 6. League Format ---------------- */
  private generateLeagueFormat(participants, tournamentId, sportId, participantCategoryId) {
    return this.generateRoundRobin(participants, tournamentId, sportId, participantCategoryId);
  }

  /** ---------------- 🏁 7. Leaderboard Format ---------------- */
  private generateLeaderboardFormat(participants, tournamentId, sportId, participantCategoryId) {
    return participants.map((p, i) => ({
      tournamentId,
      sportId,
      participantCategoryId,
      roundIdx: 1,
      roundName: 'Leaderboard',
      matchIndex: i + 1,
      participant1: p,
      status: 'scheduled',
    }));
  }

  /** ---------------- 🔥 8. Heats / Qualifiers ---------------- */
  private generateHeatsFormat(participants, tournamentId, sportId, participantCategoryId) {
    const heatSize = 4;
    const heats = this.chunkArray(participants, heatSize);
    return heats.flatMap((heat, idx) =>
      heat.map((p, i) => ({
        tournamentId,
        sportId,
        participantCategoryId,
        roundIdx: 1,
        roundName: `Heat ${idx + 1}`,
        matchIndex: i + 1,
        participant1: p,
        status: 'scheduled',
      })),
    );
  }

  /** ---------------- ⏱️ 9. Time Trials ---------------- */
  private generateTimeTrials(participants, tournamentId, sportId, participantCategoryId) {
    return participants.map((p, i) => ({
      tournamentId,
      sportId,
      participantCategoryId,
      roundIdx: 1,
      roundName: 'Time Trial',
      matchIndex: i + 1,
      participant1: p,
      status: 'scheduled',
    }));
  }

  /** ---------------- 🪙 10. Points Race / Series ---------------- */
  private generatePointsSeries(participants, tournamentId, sportId, participantCategoryId) {
    return this.generateRoundRobin(participants, tournamentId, sportId, participantCategoryId);
  }

  /** ---------------- ⚾ 11. Team League + Playoffs ---------------- */
  private generateLeaguePlayoffs(participants, tournamentId, sportId, participantCategoryId) {
    const leagueMatches = this.generateRoundRobin(participants, tournamentId, sportId, participantCategoryId);
    const playoffs = this.generateSingleElimination(participants.slice(0, 4), tournamentId, sportId, participantCategoryId);
    return [...leagueMatches, ...playoffs];
  }

  /** ---------------- 🥇 12. Heats + Finals ---------------- */
  private generateHeatsFinals(participants, tournamentId, sportId, participantCategoryId) {
    const heats = this.generateHeatsFormat(participants, tournamentId, sportId, participantCategoryId);
    const finalists = heats.slice(0, 4).map(() => new Types.ObjectId());
    const finals = this.generateSingleElimination(finalists, tournamentId, sportId, participantCategoryId);
    return [...heats, ...finals];
  }

  /** Utility: split array into groups */
  private chunkArray(arr: any[], size: number) {
    const res: any = [];
    for (let i = 0; i < arr.length; i += size) res.push(arr.slice(i, i + size));
    return res;
  }

  /** Utility: round name by count */
  private getRoundName(roundIdx: number, size: number) {
    const names = {
      2: 'Final',
      4: 'Semi Final',
      8: 'Quarter Final',
      16: 'Round of 16',
    };
    return names[size] || `Round ${roundIdx}`;
  }
}
