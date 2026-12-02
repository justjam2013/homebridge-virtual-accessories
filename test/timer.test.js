import assert from 'node:assert/strict';
import { test } from 'node:test';

const { Timer } = await import('../dist/utils/timer.js');
const { shutdownSignal } = await import('../dist/utils/utils.js');
const log = { debug() {}, error() {} };

function clock(t) {
  t.mock.timers.enable({ apis: ['Date', 'setInterval'], now: 100000 });
  const previous = shutdownSignal.isShuttingDown;
  shutdownSignal.isShuttingDown = false;
  t.after(() => { shutdownSignal.isShuttingDown = previous; });
}

test('timer measures elapsed time and expires after delayed interval callbacks', t => {
  clock(t);
  const timer = new Timer('test', log, false, 10);
  let calls = 0;
  timer.start(() => calls++);
  assert.equal(timer.getDeadline(), 110000);
  t.mock.timers.setTime(104250);
  assert.equal(timer.getRemainingDurationMillis(), 5750);
  assert.equal(timer.getRemainingDuration(), 6);
  t.mock.timers.setTime(112000);
  assert.equal(timer.getRemainingDuration(), 0);
  t.mock.timers.tick(1);
  assert.equal(calls, 1);
  assert.equal(timer.isTimerRunning(), false);
  assert.equal(timer.getDeadline(), null);
  t.mock.timers.tick(10000);
  assert.equal(calls, 1);
});

test('non-resettable start is ignored; resettable start replaces the old callback', t => {
  clock(t);
  const fixed = new Timer('fixed', log, false, 5);
  const resettable = new Timer('resettable', log, true, 5);
  const calls = [];
  fixed.start(() => calls.push('fixed'));
  resettable.start(() => calls.push('old'));
  t.mock.timers.tick(2000);
  fixed.start(() => calls.push('ignored'), 20);
  resettable.start(() => calls.push('new'), 2);
  assert.equal(fixed.getRuntime(), 5);
  assert.equal(resettable.getRuntime(), 2);
  t.mock.timers.tick(2000);
  assert.deepEqual(calls, ['new']);
  t.mock.timers.tick(1000);
  assert.deepEqual(calls, ['new', 'fixed']);
});

test('random, one-off, zero and configurable intervals retain their behavior', t => {
  clock(t);
  t.mock.method(Math, 'random', () => 0.5);
  const timer = new Timer('random', log, true, 20, true, 2, 4);
  let calls = 0;
  timer.start(() => calls++);
  assert.equal(timer.getRuntime(), 3);
  timer.start(() => calls++, 0);
  assert.equal(calls, 1);
  assert.equal(timer.isTimerRunning(), false);
  timer.start(() => calls++, 1, 100);
  assert.equal(timer.getUpdateIntervalMillis(), 100);
  t.mock.timers.tick(1000);
  assert.equal(calls, 2);
  timer.start(() => calls++, 1, 0);
  assert.equal(timer.getUpdateIntervalMillis(), 1000);
  timer.stop();
  t.mock.timers.tick(2000);
  assert.equal(calls, 2);
});

test('restored deadlines preserve fractional seconds and shutdown defers callbacks', t => {
  clock(t);
  const timer = new Timer('restored', log);
  let calls = 0;
  timer.startAtDeadline(() => calls++, 101250, 100);
  assert.equal(timer.getDeadline(), 101250);
  t.mock.timers.tick(1000);
  assert.equal(timer.getRemainingDurationMillis(), 250);
  shutdownSignal.isShuttingDown = true;
  t.mock.timers.tick(1000);
  assert.equal(calls, 0);
  assert.equal(timer.isTimerRunning(), true);
  shutdownSignal.isShuttingDown = false;
  t.mock.timers.tick(100);
  assert.equal(calls, 1);
  timer.startAtDeadline(() => calls++, Date.now() - 1);
  assert.equal(calls, 2);
});
