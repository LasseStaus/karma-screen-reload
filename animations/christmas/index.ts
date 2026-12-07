import { gavemaerke } from '@/animations/christmas/gavemaerke';
import { julekort } from '@/animations/christmas/julekort';
import { julemand } from '@/animations/christmas/julemand';
import { julesaek } from '@/animations/christmas/julesaek';
import { juletrae } from '@/animations/christmas/juletrae';
import { kalender } from '@/animations/christmas/kalender';
import { pakke } from '@/animations/christmas/pakke';
import { snekugle } from '@/animations/christmas/snekugle';
import { JUL_PICKS, JUL_THEMES } from '@/animations/christmas/theme';
import { themed } from '@/animations/christmas/themed';

const classic = [julekort, gavemaerke, kalender, julemand, juletrae, julesaek, snekugle, pakke];

const WITH_LIGHTS = new Set([julekort.id, kalender.id]);

export const christmasAnimations = [
  ...classic,
  ...JUL_THEMES.flatMap((theme) =>
    classic.map((animation) => themed(animation, theme, { lights: WITH_LIGHTS.has(animation.id) })),
  ),
  themed(juletrae, JUL_PICKS.sort),
  themed(pakke, JUL_PICKS.gul),
  themed(julekort, JUL_PICKS.nat, { lights: true }),
  themed(julekort, JUL_PICKS.soerne, { lights: true }),
  themed(julemand, JUL_PICKS.nat),
];
