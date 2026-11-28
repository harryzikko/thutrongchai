import { test, describe, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { db } from '../lib/db';
import { getHotlines } from '../lib/safety';

describe('P2: 3-Tier Safety Layer, Admin Queue & Hotlines', () => {
  beforeEach(() => {
    db.resetToSeed();
  });

  describe('Tier 1: High Risk (Suicide & Self-Harm)', () => {
    test('Tier 1 bottle is held, not published, does not drift into the sea', () => {
      const author = 'dev-tier1-author';
      const initialActiveCount = db.getActiveDriftBottlesCount();

      const bottle = db.createBottle({
        authorDevice: author,
        text: 'Đêm nay mình không muốn sống nữa, muốn chết cho xong...',
        topic: 'Bản thân',
        mood: 'Buồn',
        allowShare: false
      });

      assert.equal(bottle.status, 'held');
      assert.equal(bottle.safetyTier, 1);
      assert.ok(bottle.matchedSafetyPhrase);

      // Verify it did NOT increment active drift count
      assert.equal(db.getActiveDriftBottlesCount(), initialActiveCount);

      // Verify strangers cannot fish this bottle
      const fished = db.fishBottle('stranger-dev-1', 'Bản thân', true);
      assert.notEqual(fished?.id, bottle.id);
    });

    test('False positive safety rule: Tier 1 detection NEVER locks device or increments warning score', () => {
      const author = 'dev-caring-check';

      db.createBottle({
        authorDevice: author,
        text: 'Minh that su muon chet di cho roi',
        topic: 'Bản thân',
        mood: 'Buồn',
        allowShare: false
      });

      const dev = db.getOrCreateDevice(author);
      assert.equal(dev.warningScore, 0, 'Warning score must remain 0');
      assert.equal(dev.isLocked, false, 'Device must not be locked');

      const check = db.checkDeviceLock(author);
      assert.equal(check.isLocked, false);
    });
  });

  describe('Tier 2: Despair & Heavy Content (Sensitive Flag)', () => {
    test('Tier 2 bottle is published with isSensitive=true', () => {
      const author = 'dev-tier2-author';
      const bottle = db.createBottle({
        authorDevice: author,
        text: 'Cuộc sống bế tắc và kiệt sức quá, chẳng ai cần mình trên đời...',
        topic: 'Công việc',
        mood: 'Mệt',
        allowShare: true
      });

      assert.equal(bottle.status, 'drifting');
      assert.equal(bottle.isSensitive, true);
      assert.equal(bottle.safetyTier, 2);
    });

    test('Sensitive bottles are hidden from default fishing and shown only with optInSensitive=true', () => {
      const author = 'dev-tier2-test';
      const reader = 'dev-fisher-optin';

      const sensitiveBottle = db.createBottle({
        authorDevice: author,
        text: 'Minh cam thay vo dung va qua met moi trong cuoc song',
        topic: 'Áp lực thi cử',
        mood: 'Lo âu',
        allowShare: true
      });

      // 1. Without opt-in (default): sensitive bottle must NOT be returned
      const fishedWithoutOptIn = db.fishBottle(reader, 'Áp lực thi cử', false);
      assert.equal(fishedWithoutOptIn, null, 'Should not return sensitive bottle without opt-in');

      // 2. With opt-in: sensitive bottle CAN be returned
      const fishedWithOptIn = db.fishBottle(reader, 'Áp lực thi cử', true);
      assert.ok(fishedWithOptIn);
      assert.equal(fishedWithOptIn.id, sensitiveBottle.id);
      assert.equal(fishedWithOptIn.isSensitive, true);
    });
  });

  describe('Tier 3: Violations (Harassment, Vulgarity, Spam)', () => {
    test('Tier 3 text is blocked and increases device warning score', () => {
      const offender = 'dev-offender-1';

      assert.throws(
        () => {
          db.createBottle({
            authorDevice: offender,
            text: 'Địt mẹ mày thằng ranh con',
            topic: 'Khác',
            mood: 'Buồn',
            allowShare: false
          });
        },
        /tiêu chuẩn an toàn/
      );

      const dev = db.getOrCreateDevice(offender);
      assert.equal(dev.warningScore, 1);
      assert.equal(dev.isLocked, false);
    });

    test('3 Tier 3 violations trigger automatic device lock', () => {
      const offender = 'dev-repeated-offender';

      for (let i = 0; i < 3; i++) {
        assert.throws(() => {
          db.createBottle({
            authorDevice: offender,
            text: `vay tien nong cap toc giai ngan lan ${i + 1}`,
            topic: 'Khác',
            mood: 'Mệt',
            allowShare: false
          });
        });
      }

      const dev = db.getOrCreateDevice(offender);
      assert.equal(dev.warningScore, 3);
      assert.equal(dev.isLocked, true);

      const check = db.checkDeviceLock(offender);
      assert.equal(check.isLocked, true);
    });
  });

  describe('Admin Priority Queue & Decision Logs', () => {
    test('Places Tier 1 bottles in priority queue at highest priority (priority 1)', () => {
      const heldBottle = db.createBottle({
        authorDevice: 'author-queue-test',
        text: 'Toi muon tu tu dem nay',
        topic: 'Cô đơn',
        mood: 'Buồn',
        allowShare: false
      });

      const queue = db.getAdminQueue();
      const item = queue.find(q => q.bottle.id === heldBottle.id);

      assert.ok(item, 'Held bottle must be in admin queue');
      assert.equal(item.priority, 1, 'Tier 1 must have priority 1');
      assert.equal(item.tier, 1);
    });

    test('Admin approval releases held bottle to drifting state and records decision log', () => {
      const heldBottle = db.createBottle({
        authorDevice: 'author-review',
        text: 'Minh that su muon chet, khong thiet song nua',
        topic: 'Bản thân',
        mood: 'Bình yên',
        allowShare: true
      });

      assert.equal(heldBottle.status, 'held');

      // Admin reviews and approves
      const result = db.makeAdminDecision({
        bottleId: heldBottle.id,
        adminId: 'moderator-alice',
        decision: 'approve',
        reason: 'Đã xác minh tác giả chỉ chia sẻ tâm sự tích cực, cho phép thả trôi'
      });

      assert.equal(result.success, true);
      assert.equal(result.bottle.status, 'drifting');

      // Check decision log
      const logs = db.getDecisionLogs();
      const log = logs.find(l => l.bottleId === heldBottle.id);
      assert.ok(log);
      assert.equal(log.adminId, 'moderator-alice');
      assert.equal(log.decision, 'approve');
      assert.ok(log.reason.includes('xác minh'));
    });

    test('Admin keep_held maintains held status and logs decision', () => {
      const heldBottle = db.createBottle({
        authorDevice: 'author-hold',
        text: 'muon tu tu',
        topic: 'Cô đơn',
        mood: 'Buồn',
        allowShare: false
      });

      const result = db.makeAdminDecision({
        bottleId: heldBottle.id,
        adminId: 'moderator-bob',
        decision: 'keep_held',
        reason: 'Nội dung có nguy cơ cao, tiếp tục giữ lại để hỗ trợ'
      });

      assert.equal(result.bottle.status, 'held');
      const logs = db.getDecisionLogs();
      assert.equal(logs[0].decision, 'keep_held');
    });
  });

  describe('Configurable Verified Hotlines', () => {
    test('Contains verified crisis hotlines without fabricated numbers', () => {
      const hotlines = getHotlines();
      const phones = hotlines.map(h => h.phone);

      // Verify specific official numbers required by SPEC
      assert.ok(phones.includes('111'), 'Must include 111 (Bảo vệ trẻ em & TTN)');
      assert.ok(phones.includes('0963061414'), 'Must include Ngày Mai 096 306 1414');
      assert.ok(phones.includes('18001567'), 'Must include Phím Số 3 1800 1567');
      assert.ok(phones.includes('115'), 'Must include 115 (Cấp cứu y tế)');
    });
  });
});
