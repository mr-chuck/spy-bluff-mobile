export interface Player {
  id: string;
  name: string;
  isHost: boolean;
  isImpostor: boolean;
}

export interface GameRoom {
  code: string;
  /** lobby → playing → results */
  status: 'lobby' | 'playing' | 'results';
  mode: 'offline' | 'online';
  players: Player[];
  impostorCount: number;
  secretWord: string;
  wordCategory: string;
  wordHint: string;
  /** Index of the player whose turn it is to view their role (offline pass-the-phone) */
  revealIndex: number;
  hostId: string;
  round: number;
  createdAt: number;
  winner: 'crew' | 'impostor' | null;
}
