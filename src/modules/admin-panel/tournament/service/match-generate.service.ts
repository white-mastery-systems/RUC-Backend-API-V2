import { Injectable } from '@nestjs/common';
import { MatchStatus } from 'src/common/schemas/tournament/match.schema';

@Injectable()
export class MatchGeneratorService {

  /** Normalize participants to next power-of-2 (4 / 8 / 16 / 32) */
  normalizeParticipantsForDE(participants: any[]) {
    const sizes = [4, 8, 16, 32, 64, 128];
    let target = sizes.find(v => v >= participants.length) || 32;

    const needed = target - participants.length;

    for (let i = 0; i < needed; i++) {
      participants.push({ _id: null, isBye: true });
    }

    return participants;
  }

  private getKnockoutRoundName(remainingPlayers: number): string {
    switch (remainingPlayers) {
      case 2:
        return 'Final';
      case 4:
        return 'Semifinals';
      case 8:
        return 'Quarterfinals';
      case 16:
        return 'Round of 16';
      case 32:
        return 'Round of 32';
      case 64:
        return 'Round of 64';
      case 128:
        return 'Round of 128';
      default:
        return `Knockout (${remainingPlayers})`;
    }
  }



  /** =====================================================
   *  MAIN ENTRY
   * ===================================================== */
  async generateTournamentMatches(stageDetails, participants, payload) {

    participants = participants.map(p =>
      typeof p === "number" ? { _id: p } : p
    );

    const allMatches: any[] = [];

    let stagePlayers = participants;
    let matchIndex = 1;

    for (let stage of stageDetails) {

      if (stage.tournamentStructure === "round_robin") {
        const result = this.generateRoundRobinStage(stage, stagePlayers, payload, matchIndex);

        allMatches.push(...result.matches);
        matchIndex += result.matches.length;

        // all players move to next stage
        stagePlayers = result.qualifiers;
      }

      if (stage.tournamentStructure === "single_elimination") {
        const result = this.generateSingleEliminationStage(stagePlayers, payload, matchIndex);

        allMatches.push(...result.matches);
        matchIndex += result.matches.length;
      }

      if (stage.tournamentStructure === "double_elimination") {

        stagePlayers = this.normalizeParticipantsForDE(stagePlayers);

        const result = this.generateDoubleEliminationStage(stagePlayers, payload, matchIndex);

        allMatches.push(...result.matches);
        matchIndex += result.matches.length;
      }
    }

    return allMatches;
  }


  /** =====================================================
   *  ROUND ROBIN FIXED GROUP SPLITTING
   * ===================================================== */
  generateRoundRobinStage(stage, participants, payload, startIndex) {
    const matches: any[] = [];
    const groups: any[][] = Array.from({ length: stage.group }, () => []);

    // fair group distribution
    participants.forEach((p, i) => {
      groups[i % stage.group].push(p);
    });

    let matchIndex = startIndex;
    let roundIdx = 1;

    const qualifiers: any[] = [];

    groups.forEach((groupPlayers, g) => {

      const pairs: any[] = [];

      for (let i = 0; i < groupPlayers.length; i++) {
        for (let j = i + 1; j < groupPlayers.length; j++) {
          pairs.push([groupPlayers[i], groupPlayers[j]]);
        }
      }

      for (let leg = 1; leg <= stage.numberofLegs; leg++) {

        for (let [p1, p2] of pairs) {
          matches.push({
            participantCategoryId: payload.participantCategoryId,
            sportId: payload.sportId,
            tournamentId: payload.tournamentId,

            roundIdx,
            roundName: `Group ${g + 1} • Leg ${leg}`,
            matchIndex: matchIndex++,

            // participant1: p1._id,
            // participant2: p2._id,
            status: MatchStatus.GENERATED,
            // participant: []
          });
        }

        roundIdx++;
      }

      qualifiers.push(...groupPlayers);
    });

    return { matches, qualifiers };
  }


  // generateSingleEliminationStage(players, payload, startIndex) {
  //   const matches: any[] = [];
  //   let matchIndex = startIndex;

  //   let roundIdx = 1;
  //   let currentPlayers = [...players];

  //   while (currentPlayers.length > 1) {

  //     for (let i = 0; i < currentPlayers.length; i += 2) {

  //       matches.push({
  //         participantCategoryId: payload.participantCategoryId,
  //         sportId: payload.sportId,
  //         tournamentId: payload.tournamentId,

  //         roundIdx,
  //         roundName: `Knockout Round ${roundIdx}`,
  //         matchIndex: matchIndex++,

  //         // participant1: currentPlayers[i]?._id || null,
  //         // participant2: currentPlayers[i + 1]?._id || null,

  //         status: "scheduled",
  //       });
  //     }

  //     // move winners to next round (placeholder only)
  //     currentPlayers = new Array(Math.ceil(currentPlayers.length / 2)).fill({ _id: null });

  //     roundIdx++;
  //   }

  //   return { matches };
  // }

  generateSingleEliminationStage(players, payload, startIndex) {
    const matches: any[] = [];
    let matchIndex = startIndex;

    let roundIdx = 1;
    let currentPlayers = [...players];
    const totalPlayers = currentPlayers.length;

    while (currentPlayers.length > 1) {

      const remainingPlayers =
        totalPlayers / Math.pow(2, roundIdx - 1);

      const roundName =
        this.getKnockoutRoundName(remainingPlayers);

      for (let i = 0; i < currentPlayers.length; i += 2) {
        matches.push({
          participantCategoryId: payload.participantCategoryId,
          sportId: payload.sportId,
          tournamentId: payload.tournamentId,

          roundIdx,
          roundName,
          matchIndex: matchIndex++,

          // participant1: currentPlayers[i]?._id || null,
          // participant2: currentPlayers[i + 1]?._id || null,

          status: MatchStatus.GENERATED,
          bracket: 'KO',
        });
      }

      // placeholder winners → next round
      currentPlayers = new Array(
        Math.ceil(currentPlayers.length / 2)
      ).fill({ _id: null });

      roundIdx++;
    }

    return { matches };
  }



  /** =====================================================
   *  DOUBLE ELIMINATION — OFFICIAL BRACKET LOGIC
   * ===================================================== */
  generateDoubleEliminationStage(players, payload, startIndex) {
    const matches: any[] = [];
    let matchIndex = startIndex;

    const total = players.length;

    /** -----------------------------
     * WINNER BRACKET (CORRECT)
     * ----------------------------- */

    const WB: number[] = [];
    let size = total / 2;

    while (size >= 1) {
      WB.push(size);
      size = size / 2;
    }
    // Example 16 players → [8, 4, 2, 1]

    let p = players;
    let roundIdx = 1;

    for (let count of WB) {
      for (let i = 0; i < count; i++) {

        matches.push({
          participantCategoryId: payload.participantCategoryId,
          sportId: payload.sportId,
          tournamentId: payload.tournamentId,

          roundIdx,
          roundName: `Winner Bracket - Round ${roundIdx}`,
          matchIndex: matchIndex++,

          // participant1: p[i * 2]?._id || null,
          // participant2: p[i * 2 + 1]?._id || null,

          status: MatchStatus.GENERATED,
          // participant: [],
          bracket: "WB"
        });
      }

      p = new Array(count).fill(null);
      roundIdx++;
    }

    /** -----------------------------
     * LOSER BRACKET (OFFICIAL)
     * ----------------------------- */

    const LB_MAP = {
      4: [1, 1],
      8: [2, 2, 1, 1],
      16: [4, 4, 2, 2, 1, 1],
      32: [8, 8, 4, 4, 2, 2, 1, 1]
    };

    let lbRoundIdx = 1;

    for (let count of LB_MAP[total]) {

      for (let i = 0; i < count; i++) {

        matches.push({
          participantCategoryId: payload.participantCategoryId,
          sportId: payload.sportId,
          tournamentId: payload.tournamentId,

          roundIdx: lbRoundIdx,
          roundName: `Loser Bracket - Round ${lbRoundIdx}`,
          matchIndex: matchIndex++,

          participant1: null,
          participant2: null,

          status: MatchStatus.GENERATED,
          participant: [],
          bracket: "LB"
        });
      }

      lbRoundIdx++;
    }

    /** GRAND FINAL */
    matches.push({
      participantCategoryId: payload.participantCategoryId,
      sportId: payload.sportId,
      tournamentId: payload.tournamentId,

      roundIdx: 100,
      roundName: "Grand Final",
      matchIndex: matchIndex++,
      participant1: null,
      participant2: null,

      status: MatchStatus.GENERATED,
      participant: [],
      bracket: "FINAL"
    });

    return { matches };
  }
}
