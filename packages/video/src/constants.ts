export const VIDEO_WIDTH_PX = 1920;
export const VIDEO_HEIGHT_PX = 1080;
export const VIDEO_FPS = 30;

export const BACKGROUND_COLOR = "#0a0a0a";
export const TEXT_COLOR = "#d4d4d8";
export const MUTED_COLOR = "#737373";
export const RED_COLOR = "#f87171";
export const GREEN_COLOR = "#4ade80";
export const OVERLAY_GRADIENT_RGB = "10, 10, 10";
export const OVERLAY_GRADIENT_HEIGHT_PX = 420;
export const OVERLAY_GRADIENT_BOTTOM_ALPHA = 0.96;
export const OVERLAY_GRADIENT_MIDDLE_ALPHA = 0.55;
export const OVERLAY_GRADIENT_MIDDLE_STOP_PERCENT = 50;

export const COMMAND = "npx expect-cli init";

export const TYPING_FONT_SIZE_PX = 100;
export const CHAR_FRAMES = 2;
export const CURSOR_BLINK_FRAMES = 16;
export const TYPING_INITIAL_DELAY_FRAMES = 15;

export const ERROR_LOG_INITIAL_DELAY_FRAMES = 5;
export const ERROR_LOG_APPEAR_FRAMES = 8;
export const ERROR_LOG_APPEAR_STAGGER_FRAMES = 4;
export const ERROR_LOG_FAIL_START_FRAMES = 25;
export const ERROR_LOG_FAIL_INTERVAL_FRAMES = 8;
export const ERROR_LOG_FAIL_TRANSITION_FRAMES = 4;
export const ERROR_ICON_COLOR = "#FC272F";
export const CHECK_ICON_COLOR = "#27C840";
export const ERROR_LOG_COVERAGE_DELAY_FRAMES = 15;
export const ERROR_LOG_PASS_START_DELAY_FRAMES = 25;
export const ERROR_LOG_PASS_INTERVAL_FRAMES = 12;
export const ERROR_LOG_PASS_TRANSITION_FRAMES = 6;

export const TEST_PLAN_FONT_SIZE_PX = 38;
export const TEST_PLAN_INITIAL_DELAY_FRAMES = 15;

export const EXECUTION_STEP_FONT_SIZE_PX = 38;
export const EXECUTION_STEP_INTERVAL_FRAMES = 12;
export const EXECUTION_STEP_START_FRAME = 20;

export const SPINNER_CHARS = ["⠋", "⠙", "⠹", "⠸", "⠼", "⠴", "⠦", "⠧", "⠇", "⠏"];
export const SPINNER_SPEED_FRAMES = 3;

export const RESULTS_STEP_COUNT = 7;
export const RESULTS_ELAPSED_TIME = "12.4s";
export const RESULTS_ANIMATION_FRAMES = 20;

export const SCENE_TYPING_DURATION_FRAMES = 70;
export const SCENE_COVERAGE_BAR_DURATION_FRAMES = 95;
export const TRANSITION_DURATION_FRAMES = 15;

export const TOTAL_DURATION =
  SCENE_TYPING_DURATION_FRAMES +
  SCENE_COVERAGE_BAR_DURATION_FRAMES +
  345 -
  TRANSITION_DURATION_FRAMES * 2;
