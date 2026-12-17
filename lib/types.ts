export type Candidate = {
  id: string;
  characterName: string;
  fullName: string;
  photoUrl: string;
  score: number;
  rank: number;
};

export type PartyData = { candidates: Candidate[]; totalRegistered: number; totalVotes: number };
