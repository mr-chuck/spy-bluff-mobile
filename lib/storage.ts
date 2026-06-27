import AsyncStorage from '@react-native-async-storage/async-storage';
import { GameRoom } from './types';

const ROOM_KEY = 'spy_bluff_room_';
const PLAYER_ID_KEY = 'spy_bluff_player_id';
const PLAYER_NAME_KEY = 'spy_bluff_player_name';

export async function saveRoom(room: GameRoom): Promise<void> {
  try {
    await AsyncStorage.setItem(ROOM_KEY + room.code, JSON.stringify(room));
  } catch (error) {
    console.error('Error saving room:', error);
  }
}

export async function getRoom(code: string): Promise<GameRoom | null> {
  try {
    const data = await AsyncStorage.getItem(ROOM_KEY + code);
    return data ? JSON.parse(data) : null;
  } catch (error) {
    console.error('Error loading room:', error);
    return null;
  }
}

export async function deleteRoom(code: string): Promise<void> {
  try {
    await AsyncStorage.removeItem(ROOM_KEY + code);
  } catch (error) {
    console.error('Error deleting room:', error);
  }
}

export async function savePlayerName(name: string): Promise<void> {
  try {
    await AsyncStorage.setItem(PLAYER_NAME_KEY, name);
  } catch (error) {
    console.error('Error saving player name:', error);
  }
}

export async function getPlayerName(): Promise<string | null> {
  try {
    return await AsyncStorage.getItem(PLAYER_NAME_KEY);
  } catch (error) {
    console.error('Error loading player name:', error);
    return null;
  }
}

export async function savePlayerId(id: string): Promise<void> {
  try {
    await AsyncStorage.setItem(PLAYER_ID_KEY, id);
  } catch (error) {
    console.error('Error saving player ID:', error);
  }
}

export async function getPlayerId(): Promise<string | null> {
  try {
    return await AsyncStorage.getItem(PLAYER_ID_KEY);
  } catch (error) {
    console.error('Error loading player ID:', error);
    return null;
  }
}
