import { test, describe, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { db } from '../lib/db';

describe('Retention of Existing Core Features', () => {
  beforeEach(() => {
    db.resetToSeed();
  });

  test('Reporting a bottle transitions its status to held and adds warning score', () => {
    const bottle = db.createBottle({
      authorDevice: 'bad-actor-dev',
      text: 'Nội dung gây khó chịu',
      topic: 'Khác',
      mood: 'Mệt',
      allowShare: false
    });

    assert.equal(bottle.status, 'drifting');

    const repResult = db.reportBottle(bottle.id, 'reporter-1', 'Thô tục');
    assert.equal(repResult.success, true);

    const updated = db.getBottleById(bottle.id);
    assert.equal(updated?.status, 'held');

    const authorDev = db.getOrCreateDevice('bad-actor-dev');
    assert.equal(authorDev.warningScore, 1);
  });

  test('Device lock triggers when warning score reaches threshold (3)', () => {
    const badDev = 'repeated-offender-dev';

    for (let i = 1; i <= 3; i++) {
      const b = db.createBottle({
        authorDevice: badDev,
        text: `Spam lần ${i}`,
        topic: 'Khác',
        mood: 'Mệt',
        allowShare: false
      });
      db.reportBottle(b.id, `reporter-${i}`, 'Spam quảng cáo');
    }

    const { isLocked, reason } = db.checkDeviceLock(badDev);
    assert.equal(isLocked, true);
    assert.ok(reason?.includes('bị khóa'));

    // Attempt to write bottle when locked should fail
    assert.throws(() => {
      db.createBottle({
        authorDevice: badDev,
        text: 'Thử gửi khi bị khóa',
        topic: 'Khác',
        mood: 'Mệt',
        allowShare: false
      });
    }, /bị khóa/);
  });

  test('Appeal submission records entry for locked device', () => {
    const appeal = db.submitAppeal('locked-device-1', 'Tôi cam kết tuân thủ quy tắc');
    assert.equal(appeal.deviceId, 'locked-device-1');
    assert.equal(appeal.status, 'pending');
  });

  test('Daily reset expires bottles older than 7 days', () => {
    // Create an expired bottle directly in DB
    const expiredBottle = db.createBottle({
      authorDevice: 'old-author',
      text: 'Chai từ tuần trước',
      topic: 'Bản thân',
      mood: 'Bình yên',
      allowShare: true
    });
    // Manually backdate expiresAt
    expiredBottle.expiresAt = new Date(Date.now() - 3600000).toISOString();

    const resetResult = db.dailyReset();
    assert.ok(resetResult.expiredCount >= 1);

    const check = db.getBottleById(expiredBottle.id);
    assert.equal(check?.status, 'expired');
  });
});
