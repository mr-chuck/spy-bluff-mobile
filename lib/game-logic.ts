import { Player } from './types';

/** Pick `count` impostors, preferring non-host players. */
export function pickImpostors(players: Player[], count: number): string[] {
  const pool = players.filter(p => !p.isHost).length >= count
    ? players.filter(p => !p.isHost)
    : players;
  const shuffled = [...pool].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count).map(p => p.id);
}
