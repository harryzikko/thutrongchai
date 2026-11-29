import { test, describe, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { db, normalizeRecoveryCode } from '../lib/db';

describe('P3: Timed Bottles, Recovery Code & Opening Flow', () => {
  beforeEach(() => {
    db.resetToSeed();
  });

  describe('Creation, Durations & 8-Character Recovery Code', () => {
    test('Creates timed bottle with valid durations (30, 100, 365 days) and 8-character recovery code', () => {
      const author = 'dev-timed-creator';
      const durations = [30, 100, 365];

      durations.forEach((days) => {
        const bottle = db.createBottle({
          authorDevice: author,
          text: `Thư gửi chính mình sau ${days} ngày`,
          topic: 'Bản thân',
          mood: 'Bình yên',
          allowShare: false,
          mode: 'timed',
          durationDays: days
        });

        assert.equal(bottle.mode, 'timed');
        assert.equal(bottle.status, 'docked', 'Timed bottle must have docked status so it never drifts');
        assert.equal(bottle.durationDays, days);
        assert.ok(bottle.openAt);

        // Verify openAt is approx `days` in the future
        const createdMs = new Date(bottle.createdAt).getTime();
        const openMs = new Date(bottle.openAt).getTime();
        const diffDays = Math.round((openMs - createdMs) / 86400000);
        assert.equal(diffDays, days);

        // Verify 8-character recovery code (excluding hyphen)
        assert.ok(bottle.recoveryCode);
        const normalized = normalizeRecoveryCode(bottle.recoveryCode);
        assert.equal(normalized.length, 8, 'Normalized recovery code must be exactly 8 characters');
      });
    });

    test('Creates timed bottle with custom exact openAt timestamp (e.g. 6 hours in future)', () => {
      const author = 'dev-timed-custom-creator';
      const sixHoursFuture = new Date(Date.now() + 6 * 3600000).toISOString();

      const bottle = db.createBottle({
        authorDevice: author,
        text: 'Thư hẹn mở sau 6 giờ',
        topic: 'Tâm sự',
        mood: 'Bình yên',
        allowShare: false,
        mode: 'timed',
        openAt: sixHoursFuture
      });

      assert.equal(bottle.mode, 'timed');
      assert.equal(bottle.status, 'docked');
      assert.equal(bottle.openAt, sixHoursFuture);
      assert.ok(bottle.durationDays && bottle.durationDays < 1, 'Duration days is fractional for hours');
      assert.ok(bottle.recoveryCode);
    });
  });

  describe('Privacy & Stranger Isolation', () => {
    test('Timed bottles are visible ONLY to the author and NEVER drift into the sea for strangers', () => {
      const author = 'dev-private-author';
      const stranger = 'dev-curious-stranger';

      const timedBottle = db.createBottle({
        authorDevice: author,
        text: 'Bí mật thầm kín chỉ riêng mình đọc được',
        topic: 'Tình cảm',
        mood: 'Buồn',
        allowShare: false,
        mode: 'timed',
        durationDays: 30
      });

      // 1. Author sees it in their timed list
      const authorBottles = db.getTimedBottles(author);
      assert.equal(authorBottles.length, 1);
      assert.equal(authorBottles[0].id, timedBottle.id);

      // 2. Stranger does NOT see it in their timed list
      const strangerBottles = db.getTimedBottles(stranger);
      assert.equal(strangerBottles.length, 0);

      // 3. Stranger fishing the ocean CANNOT fish this timed bottle
      const fished = db.fishBottle(stranger, 'Tình cảm', true);
      assert.notEqual(fished?.id, timedBottle.id);

      // 4. Timed bottle is NOT included in ocean active drift count
      const activeCount = db.getActiveDriftBottlesCount();
      const allBottles = (db as any).data.bottles;
      const driftCountManual = allBottles.filter(
        (b: any) => b.status === 'drifting' && b.expiresAt > new Date().toISOString()
      ).length;
      assert.equal(activeCount, driftCountManual);
    });
  });

  describe('Recovery Code Restoration Across Devices', () => {
    test('Restores timed bottle onto a new device using the 8-character recovery code', () => {
      const oldDevice = 'dev-old-phone';
      const newDevice = 'dev-new-laptop';

      const originalBottle = db.createBottle({
        authorDevice: oldDevice,
        text: 'Kỷ niệm mùa thi năm 2026',
        topic: 'Áp lực thi cử',
        mood: 'Lo âu',
        allowShare: false,
        mode: 'timed',
        durationDays: 100
      });

      const recoveryCode = originalBottle.recoveryCode!;
      assert.ok(recoveryCode);

      // New device restores bottle using the recovery code
      const restored = db.restoreTimedBottle(newDevice, recoveryCode);
      assert.equal(restored.id, originalBottle.id);
      assert.equal(restored.authorDevice, newDevice);

      // Now new device sees it in their timed bottles
      const newDeviceBottles = db.getTimedBottles(newDevice);
      assert.equal(newDeviceBottles.length, 1);
      assert.equal(newDeviceBottles[0].id, originalBottle.id);

      // Old device no longer sees it
      const oldDeviceBottles = db.getTimedBottles(oldDevice);
      assert.equal(oldDeviceBottles.length, 0);
    });

    test('Handles case-insensitivity and formatting variations in recovery codes', () => {
      const author = 'dev-format-test';
      const bottle = db.createBottle({
        authorDevice: author,
        text: 'Nội dung kiểm tra mã',
        topic: 'Bản thân',
        mood: 'Vui',
        allowShare: false,
        mode: 'timed',
        durationDays: 30
      });

      const rawCode = bottle.recoveryCode!; // e.g. "A7K2-9QXM"
      const lowerWithoutHyphen = rawCode.toLowerCase().replace('-', ''); // "a7k29qxm"

      const restored = db.restoreTimedBottle('dev-format-receiver', lowerWithoutHyphen);
      assert.equal(restored.id, bottle.id);
    });

    test('Rejects invalid recovery code with clean error', () => {
      assert.throws(() => {
        db.restoreTimedBottle('dev-fail', 'INVALID99');
      }, /Không tìm thấy chai hẹn giờ/);
    });
  });

  describe('Opening Flow on Due Date & Skip Option', () => {
    test('Rejects opening before due date', () => {
      const author = 'dev-early-bird';
      const futureBottle = db.createBottle({
        authorDevice: author,
        text: 'Thư chưa đến hạn',
        topic: 'Bản thân',
        mood: 'Bình yên',
        allowShare: false,
        mode: 'timed',
        durationDays: 100
      });

      assert.throws(() => {
        db.openTimedBottle({
          bottleId: futureBottle.id,
          deviceId: author
        });
      }, /Chưa đến ngày mở/);
    });

    test('Allows opening on due date with reflection response or with Skip', () => {
      const author = 'dev-reflection-test';
      const bottle = db.createBottle({
        authorDevice: author,
        text: 'Gửi tôi của ngày mai: Bạn đã làm rất tốt rồi.',
        topic: 'Bản thân',
        mood: 'Bình yên',
        allowShare: false,
        mode: 'timed',
        durationDays: 30
      });

      // Manually simulate that due date has arrived (set openAt to yesterday)
      bottle.openAt = new Date(Date.now() - 86400000).toISOString();

      // 1. Open with reflection response
      const openedWithReflection = db.openTimedBottle({
        bottleId: bottle.id,
        deviceId: author,
        reflectionResponse: 'Chào bạn của ngày xưa, hôm nay mình đã bình an hơn rất nhiều.'
      });

      assert.equal(openedWithReflection.isOpened, true);
      assert.equal(
        openedWithReflection.openedResponse,
        'Chào bạn của ngày xưa, hôm nay mình đã bình an hơn rất nhiều.'
      );

      // 2. Open another bottle with Skip (no reflection response)
      const bottleToSkip = db.createBottle({
        authorDevice: author,
        text: 'Thư tôi muốn mở ngay mà không cần hồi đáp',
        topic: 'Công việc',
        mood: 'Mệt',
        allowShare: false,
        mode: 'timed',
        durationDays: 30
      });
      bottleToSkip.openAt = new Date(Date.now() - 86400000).toISOString();

      const openedWithSkip = db.openTimedBottle({
        bottleId: bottleToSkip.id,
        deviceId: author
      });

      assert.equal(openedWithSkip.isOpened, true);
      assert.equal(openedWithSkip.openedResponse, undefined);
    });
  });
});
