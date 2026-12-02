export const LANE_WIDTH = 3.2;
export const LANES = {
  LEFT: LANE_WIDTH,   // +X is Screen Left when camera faces +Z
  CENTER: 0,
  RIGHT: -LANE_WIDTH, // -X is Screen Right when camera faces +Z
};

export const INITIAL_SPEED = 24; // units per second
export const MAX_SPEED = 50;
export const SPEED_ACCELERATION = 0.35; // speed increase per 100m

export const JUMP_VELOCITY = 13.5;
export const SUPER_JUMP_VELOCITY = 18.5;
export const GRAVITY = 36;
export const SLIDE_DURATION = 0.75; // seconds

export const CHUNK_LENGTH = 70; // length of each track chunk in units
export const ACTIVE_CHUNKS_COUNT = 6; // chunks ahead in view

export const CHASER_DEFAULT_DISTANCE = 5.5; // distance behind Modi
export const CHASER_CLOSE_DISTANCE = 2.0; // distance when stumbling
export const CHASER_CATCH_DISTANCE = 1.0;
export const STUMBLE_DURATION = 5.5; // seconds Rahul stays close after stumble

export const SOUND_FREQUENCIES = {
  COIN: [523.25, 659.25, 783.99, 1046.5], // C5, E5, G5, C6
  POWERUP: [440, 554.37, 659.25, 880], // A Major fanfare
  JUMP: [220, 440],
  SLIDE: [350, 150],
  CRASH: [100, 40],
};
