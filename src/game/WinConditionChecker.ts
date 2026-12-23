import { resolve } from "./EnergyResolver";
import type { Tile } from "./TileRotation";
export function won(tiles: Tile[], e = resolve(tiles)) {
  return (
    e.total > 0 &&
    e.connected === e.total &&
    !e.open &&
    tiles.every(
      (t, i) =>
        !t.mask ||
        (e.power[i][0] > 0 &&
          e.power[i][0] !== 3 &&
          (!t.bridge || (!!e.power[i][1] && e.power[i][1] !== 3))),
    )
  );
}
