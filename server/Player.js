// Player.js — server-side player state

export class ServerPlayer {
  /**
   * @param {string} id     uuid
   * @param {string} name   display name
   * @param {string} color  hex string
   */
  constructor(id, name, color) {
    this.id    = id;
    this.name  = name;
    this.color = color;

    // World position (sent by client, trusted for display only)
    this.x = 0;
    this.y = 1.5;
    this.z = 0;

    this.alive = true;
  }
}
