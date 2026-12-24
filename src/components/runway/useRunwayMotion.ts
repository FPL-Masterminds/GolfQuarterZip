"use client";

import { useCallback, useEffect, useRef, type CSSProperties } from "react";

/** Each place further back in the line is this much smaller than the one in front. */
const DEPTH_RATIO = 0.78;
/** Places visible behind the front golfer before the line fades out. */
const VISIBLE_DEPTH = 3;
const WALK_STIFFNESS = 38;
const FOCUS_STIFFNESS = 58;
const SETTLED_DISTANCE = 0.03;

interface Pose {
  x: number;
  exit: number;
  scale: number;
  opacity: number;
  blur: number;
  z: number;
}

const wrap = (value: number, count: number) => ((value % count) + count) % count;

/**
 * Where a golfer stands for a given distance from the front of the line.
 * 0 is the front, positive values queue behind, and 0 to -1 is walking out past the camera.
 */
function poseAt(distance: number): Pose {
  if (distance < 0) {
    const exit = -distance;
    return {
      x: 0,
      exit,
      scale: 1 + 0.1 * exit,
      opacity: Math.max(0, 1 - 1.12 * exit),
      blur: 3 * exit,
      z: 110,
    };
  }
  const scale = DEPTH_RATIO ** distance;
  const fade = Math.min(1, Math.max(0, VISIBLE_DEPTH + 1 - distance));
  return {
    x: (1 - scale) / (1 - DEPTH_RATIO),
    exit: 0,
    scale,
    opacity: (1 - 0.1 * distance) * fade,
    blur: Math.min(2.4, distance * 0.8),
    z: Math.round(100 - distance * 10),
  };
}

function distanceFromFront(index: number, position: number, count: number) {
  const distance = wrap(index - position, count);
  return distance > count - 1 ? distance - count : distance;
}

function poseVariables(pose: Pose, dim: number, focus: number) {
  const opacity = pose.opacity * dim;
  return {
    "--x": pose.x.toFixed(4),
    "--e": pose.exit.toFixed(4),
    "--s": pose.scale.toFixed(4),
    "--f": focus.toFixed(4),
    opacity: opacity.toFixed(3),
    filter: pose.blur > 0.05 ? `blur(${pose.blur.toFixed(1)}px)` : "none",
    "z-index": String(pose.z),
    visibility: opacity < 0.01 ? "hidden" : "visible",
  };
}

/** Server-rendered starting position, so the line is standing before any script runs. */
export function initialFigureStyle(index: number, count: number): CSSProperties {
  const { "z-index": zIndex, ...rest } = poseVariables(
    poseAt(distanceFromFront(index, 0, count)),
    1,
    0,
  );
  return { ...rest, zIndex } as CSSProperties;
}

interface MotionState {
  position: number;
  velocity: number;
  target: number;
  dragStart: number | null;
  focusIndex: number | null;
  focus: number[];
  focusVelocity: number[];
  frame: number;
  lastTime: number;
  announced: boolean;
}

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Drives the line of golfers with one critically damped spring. There is a single position
 * and a single target, so any number of fast clicks simply moves the target: no queue of
 * animations to get stuck, and never two golfers at the front.
 */
export function useRunwayMotion(count: number, onSettled: () => void) {
  const figures = useRef<(HTMLElement | null)[]>([]);
  const state = useRef<MotionState>({
    position: 0,
    velocity: 0,
    target: 0,
    dragStart: null,
    focusIndex: null,
    focus: Array.from({ length: count }, () => 0),
    focusVelocity: Array.from({ length: count }, () => 0),
    frame: 0,
    lastTime: 0,
    announced: true,
  });

  const paint = useCallback(() => {
    const s = state.current;
    figures.current.forEach((element, index) => {
      if (!element) return;
      const othersFocus = Math.max(0, ...s.focus.filter((_, i) => i !== index));
      const variables = poseVariables(
        poseAt(distanceFromFront(index, s.position, count)),
        1 - 0.88 * Math.min(1, othersFocus),
        s.focus[index],
      );
      for (const [name, value] of Object.entries(variables)) {
        element.style.setProperty(name, value);
      }
    });
  }, [count]);

  const run = useCallback(() => {
    const s = state.current;

    const announceIfSettled = () => {
      if (!s.announced && Math.abs(s.target - s.position) < SETTLED_DISTANCE) {
        s.announced = true;
        onSettled();
      }
    };

    if (prefersReducedMotion()) {
      s.position = s.target;
      s.velocity = 0;
      s.focus = s.focus.map((_, i) => (i === s.focusIndex ? 1 : 0));
      s.focusVelocity.fill(0);
      paint();
      // Wait a frame so "settled" always arrives after the caller has recorded the move.
      cancelAnimationFrame(s.frame);
      s.frame = requestAnimationFrame(() => {
        s.frame = 0;
        announceIfSettled();
      });
      return;
    }

    const tick = (now: number) => {
      const elapsed = Math.min(0.048, (now - s.lastTime) / 1000);
      s.lastTime = now;
      const steps = 4;
      const dt = elapsed / steps;
      let moving = false;

      for (let step = 0; step < steps; step++) {
        const pull = WALK_STIFFNESS * (s.target - s.position);
        s.velocity += (pull - 2 * Math.sqrt(WALK_STIFFNESS) * s.velocity) * dt;
        s.position += s.velocity * dt;
        for (let i = 0; i < count; i++) {
          const goal = i === s.focusIndex ? 1 : 0;
          const focusPull = FOCUS_STIFFNESS * (goal - s.focus[i]);
          s.focusVelocity[i] +=
            (focusPull - 2 * Math.sqrt(FOCUS_STIFFNESS) * s.focusVelocity[i]) * dt;
          s.focus[i] += s.focusVelocity[i] * dt;
        }
      }

      for (let i = 0; i < count; i++) {
        const goal = i === s.focusIndex ? 1 : 0;
        if (Math.abs(goal - s.focus[i]) > 0.001) moving = true;
        else s.focus[i] = goal;
      }

      if (Math.abs(s.target - s.position) > 0.0008 || Math.abs(s.velocity) > 0.004) {
        moving = true;
      } else {
        // Fold whole laps away so the numbers stay small however long someone browses.
        s.target = wrap(s.target, count);
        s.position = s.target;
        s.velocity = 0;
      }

      paint();
      announceIfSettled();
      s.frame = moving ? requestAnimationFrame(tick) : 0;
    };

    if (!s.frame) {
      s.lastTime = performance.now();
      s.frame = requestAnimationFrame(tick);
    }
  }, [count, onSettled, paint]);

  const moveTo = useCallback(
    (target: number) => {
      const s = state.current;
      s.target = target;
      s.dragStart = null;
      s.focusIndex = null;
      s.announced = false;
      run();
      return wrap(target, count);
    },
    [count, run],
  );

  const moveBy = useCallback((step: number) => moveTo(state.current.target + step), [moveTo]);

  const moveToIndex = useCallback(
    (index: number) => {
      const from = state.current.target;
      let step = wrap(index - from, count);
      if (step > count / 2) step -= count;
      return moveTo(from + step);
    },
    [count, moveTo],
  );

  const drag = useCallback(
    (offset: number) => {
      const s = state.current;
      if (s.dragStart === null) {
        cancelAnimationFrame(s.frame);
        s.frame = 0;
        s.velocity = 0;
        s.focusIndex = null;
        s.focus.fill(0);
        s.focusVelocity.fill(0);
        s.dragStart = s.target;
        s.announced = false;
      }
      s.position = s.dragStart + Math.max(-1, Math.min(1, offset));
      paint();
    },
    [paint],
  );

  const focusOn = useCallback(
    (index: number | null) => {
      state.current.focusIndex = index;
      run();
    },
    [run],
  );

  const registerFigure = useCallback((index: number, element: HTMLElement | null) => {
    figures.current[index] = element;
  }, []);

  useEffect(() => {
    const s = state.current;
    return () => {
      cancelAnimationFrame(s.frame);
      s.frame = 0;
    };
  }, []);

  return { registerFigure, moveBy, moveToIndex, drag, focusOn };
}
