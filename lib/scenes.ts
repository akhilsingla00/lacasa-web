/** Rendered pictures of the LACASA house, used at the top of inner pages. */
const W = "/home/walk";
export const SCENES = {
  evening: `${W}/evening.webp`,
  lock: `${W}/banner-lock.webp`,
  room: `${W}/banner-room.webp`,
  curtain: `${W}/banner-curtain.webp`,
} as const;

/** The scene for a product category. A hero image set in the admin is used instead of these. */
export const CATEGORY_SCENE: Record<string, string> = {
  "smart-door-locks": SCENES.lock,
  "touch-panels": SCENES.room,
  "motorized-curtains": SCENES.curtain,
};

export const SOLUTION_SCENE: Record<string, string> = {
  homes: SCENES.room,
  builders: SCENES.evening,
  installers: SCENES.lock,
};
