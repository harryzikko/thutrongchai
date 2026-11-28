import { test, describe, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { db } from '../lib/db';
import { COMMUNITY_COUNT_THRESHOLD, GENERIC_MOOD_SENTENCE } from '../lib/constants';

describe('P1 (a): Daily Mood Tracking & Threshold Logic', () => {
  beforeEach(() => {
    db.resetToSeed();
  });

  test('Shows generic sentence when mood count is below threshold (< 20)', () => {
    // Record mood for 5 different devices
    for (let i = 1; i <= 5; i++) {
      db.recordDailyMood(`dev-user-${i}`, 'Bình yên');
    }

    const stats = db.getMoodStats('Bình yên');
    assert.equal(stats.countToday, 5);
    assert.equal(stats.showCommunityCount, false);
    assert.equal(stats.displayMessage, GENERIC_MOOD_SENTENCE);
    assert.ok(stats.countToday < COMMUNITY_COUNT_THRESHOLD);
  });

  test('Shows community count only when at least 20 people picked the mood (>= 20)', () => {
    // Record mood for 20 devices
    for (let i = 1; i <= 20; i++) {
      db.recordDailyMood(`dev-bulk-${i}`, 'Vui');
    }

    const statsAt20 = db.getMoodStats('Vui');
    assert.equal(statsAt20.countToday, 20);
    assert.equal(statsAt20.showCommunityCount, true);
    assert.equal(statsAt20.displayMessage, 'Hôm nay có 20 người cũng thấy như bạn 🌊');

    // Add 1 more
    db.recordDailyMood('dev-bulk-21', 'Vui');
    const statsAt21 = db.getMoodStats('Vui');
    assert.equal(statsAt21.countToday, 21);
    assert.equal(statsAt21.showCommunityCount, true);
    assert.equal(statsAt21.displayMessage, 'Hôm nay có 21 người cũng thấy như bạn 🌊');
  });

  test('Same device updating mood on the same day does not duplicate count', () => {
    db.recordDailyMood('device-alice', 'Buồn');
    assert.equal(db.getMoodStats('Buồn').countToday, 1);

    // Update to 'Bình yên'
    db.recordDailyMood('device-alice', 'Bình yên');
    assert.equal(db.getMoodStats('Buồn').countToday, 0);
    assert.equal(db.getMoodStats('Bình yên').countToday, 1);
  });
});
