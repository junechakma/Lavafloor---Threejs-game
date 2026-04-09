// Protocol.js — shared message type constants (client copy)

export const MSG = {
  // Client → Server
  C_JOIN:   'c_join',
  C_INPUT:  'c_input',
  C_PING:   'c_ping',

  // Server → Client
  S_JOINED:       's_joined',
  S_ROOM_STATE:   's_room_state',
  S_TILE_CRACK:   's_tile_crack',
  S_TILE_FALL:    's_tile_fall',
  S_PLAYER_DIED:  's_player_died',
  S_GAME_WIN:     's_game_win',
  S_GAME_START:   's_game_start',
  S_WAITING:      's_waiting',
  S_PONG:         's_pong',
};
