// CharacterModel.js — builds scaled animal models for in-game player rendering

import { Dragon }   from '../characters/Dragon.js';
import { Rabbit }   from '../characters/Rabbit.js';
import { Panda }    from '../characters/Panda.js';
import { Lion }     from '../characters/Lion.js';
import { Giraffe }  from '../characters/Giraffe.js';
import { Fox }      from '../characters/Fox.js';
import { Elephant } from '../characters/Elephant.js';
import { Penguin }  from '../characters/Penguin.js';
import { Pig }      from '../characters/Pig.js';
import { charColor } from './CharacterMeta.js';

// Scale + y-offset calibrated so each model fits within ~0.9 game units tall.
// yOffset shifts the model inside its parent group so feet sit at ground level.
const CHAR_CFG = {
  dragon:   { scale: 0.0095, yOffset:  0.30, labelY: 1.15 },
  rabbit:   { scale: 0.0130, yOffset:  0.22, labelY: 0.95 },
  panda:    { scale: 0.0115, yOffset:  0.28, labelY: 1.00 },
  lion:     { scale: 0.0120, yOffset:  0.26, labelY: 1.00 },
  giraffe:  { scale: 0.0065, yOffset:  0.26, labelY: 1.40 },
  fox:      { scale: 0.0165, yOffset:  0.22, labelY: 0.90 },
  elephant: { scale: 0.0110, yOffset:  0.26, labelY: 1.05 },
  penguin:  { scale: 0.0160, yOffset:  0.30, labelY: 0.90 },
  pig:      { scale: 0.0190, yOffset:  0.34, labelY: 0.90 },
};

const FACTORIES = {
  dragon:   () => new Dragon(),
  rabbit:   () => new Rabbit(),
  panda:    () => new Panda(),
  lion:     () => new Lion(),
  giraffe:  () => new Giraffe(),
  fox:      () => new Fox(),
  elephant: () => new Elephant(),
  penguin:  () => new Penguin(),
  pig:      () => new Pig(),
};

/**
 * Build a scaled animal model ready to attach to a player group.
 *
 * @param {string} characterId
 * @returns {{
 *   group:   THREE.Group,   // the scaled model — add this to the player mesh group
 *   labelY:  number,        // suggested y for the floating name label
 *   color:   string,        // hex color for label text
 *   tick:    (t: number) => void  // call every frame with Date.now()*0.001
 * }}
 */
export function buildCharacterModel(characterId) {
  const id      = FACTORIES[characterId] ? characterId : 'dragon';
  const cfg     = CHAR_CFG[id];
  const instance = FACTORIES[id]();

  const group = instance.threegroup;
  group.scale.setScalar(cfg.scale);
  group.position.y = cfg.yOffset;

  // Wrap the update call so Dragon (no-arg) and others (takes t) both work
  function tick(t) {
    if (id === 'dragon') {
      if (!instance.isSneezing) instance.update();
    } else {
      if (!instance.isReacting) instance.update(t);
    }
  }

  return {
    group,
    labelY: cfg.labelY,
    color:  charColor(id),
    tick,
  };
}
