/**
 * How things move on this site, all of it in one place. A thing starts from rest, gathers speed,
 * slows down and stops at its place, once. It never goes past it. The heavier it is, the longer it
 * takes to get going and to stop.
 *
 * The curve is four lags in a row, each following the one before it. Position, speed and
 * acceleration all start at zero, and slowing down takes longer than speeding up.
 */
const LAGS = 4;
/** How many lag times it takes to be 99.8% there. */
const REACH = 12.4;

/** Seconds from rest to rest. */
export const weights = {
  /** Links, buttons, small marks. */
  light: 0.24,
  /** What opens and slides inside a page. */
  middle: 0.46,
  /** Pictures, titles, whole pages. */
  heavy: 0.72,
};

/** How far along a thing is, both from 0 to 1. */
export function travel(time: number) {
  if (time <= 0) return 0;
  if (time >= 1) return 1;
  const left = (x: number) => {
    let term = Math.exp(-x);
    let sum = term;
    for (let i = 1; i < LAGS; i++) sum += term *= x / i;
    return sum;
  };
  return (1 - left(time * REACH)) / (1 - left(REACH));
}

/** The same curve for the stylesheet: `transition: opacity var(--light)`. */
export function motionStyles() {
  const steps = 32;
  const curve = Array.from({ length: steps + 1 }, (_, i) => +travel(i / steps).toFixed(4));
  const names = Object.entries(weights).map(
    ([name, seconds]) => `--${name}-time:${seconds}s;--${name}:var(--${name}-time) var(--travel);`,
  );
  return `:root{--travel:linear(${curve.join(",")});${names.join("")}}`;
}

/**
 * Follows a target that may change on the way. A new target never makes it jump or stop short: it
 * keeps the speed it has and turns towards the new place, braking harder if that is nearer.
 */
export class Follower {
  /** The lags, first to last. The last one is where the thing is. */
  private lags: number[];
  private rate: number;
  goal: number;

  constructor(
    at: number,
    private seconds: number,
  ) {
    this.lags = Array(LAGS).fill(at);
    this.goal = at;
    this.rate = REACH / seconds;
  }

  get at() {
    return this.lags[LAGS - 1];
  }

  get resting() {
    const size = Math.max(1, Math.abs(this.goal));
    return this.lags.every((lag) => Math.abs(lag - this.goal) < 0.0001 * size);
  }

  to(goal: number) {
    this.goal = goal;
    const [, c, b, x] = this.lags;
    const speed = (b - x) * this.rate;
    const pull = (c - 2 * b + x) * this.rate ** 2;
    /** The lags that have this speed and pull at another rate. */
    const again = (rate: number) => {
      const near = x + speed / rate;
      const next = pull / rate ** 2 + 2 * near - x;
      return [next, next, near, x];
    };
    const usual = REACH / this.seconds;
    for (let rate = usual; ; rate *= 1.25) {
      this.lags = again(rate);
      this.rate = rate;
      if (rate > usual * 30 || !this.passes()) return;
    }
  }

  /** Whether it would go past its place from here. */
  private passes() {
    const lags = [...this.lags];
    const side = Math.sign(this.goal - this.at) || Math.sign(this.at - lags[LAGS - 2]);
    const slack = 0.001 * Math.abs(this.goal - this.at);
    for (let i = 0; i < 400; i++) {
      step(lags, this.goal, 0.05);
      if ((lags[LAGS - 1] - this.goal) * side > slack) return true;
    }
    return false;
  }

  move(seconds: number) {
    const time = seconds * this.rate;
    const parts = Math.ceil(time / 0.05);
    for (let i = 0; i < parts; i++) step(this.lags, this.goal, time / parts);
    if (this.resting) this.lags.fill(this.goal);
    return this.at;
  }
}

/** Time counted in lag times. Each lag is moved with the one before it halfway through its step. */
function step(lags: number[], goal: number, time: number) {
  const share = 1 - Math.exp(-time);
  let ahead = goal;
  for (let i = 0; i < lags.length; i++) {
    const before = lags[i];
    lags[i] += (ahead - before) * share;
    ahead = (before + lags[i]) / 2;
  }
}

/** Drives a follower, frame by frame, for as long as it moves. */
export function follow(at: number, seconds: number, show: (at: number) => void) {
  const follower = new Follower(at, seconds);
  let frame = 0;
  let last = 0;
  const tick = (now: number) => {
    show(follower.move(last ? Math.min(now - last, 50) / 1000 : 1 / 120));
    last = now;
    frame = follower.resting ? 0 : requestAnimationFrame(tick);
  };
  return {
    to(goal: number) {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return this.put(goal);
      follower.to(goal);
      if (frame) return;
      last = 0;
      frame = requestAnimationFrame(tick);
    },
    /** Straight there, without moving. */
    put(goal: number) {
      cancelAnimationFrame(frame);
      frame = 0;
      Object.assign(follower, new Follower(goal, seconds));
      show(goal);
    },
  };
}
