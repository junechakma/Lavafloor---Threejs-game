// Player.js — server-side player state

export class ServerPlayer {
  /**
   * @param {string} id         uuid
   * @param {string} name       display name
   * @param {string} character  character id, e.g. 'dragon' | 'rabbit' | 'panda' …
   */
  constructor(id, name, character) {
    this.id        = id;
    this.name      = name;
    this.character = character;

    // World position (sent by client, trusted for display only)
    this.x = 0;
    this.y = 1.5;
    this.z = 0;

    this.alive = true;
  }
}
