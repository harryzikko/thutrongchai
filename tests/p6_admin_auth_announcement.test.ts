import test from 'node:test';
import assert from 'node:assert/strict';
import { db } from '../lib/db';
import { getAdminSecret, isValidAdminToken, generateAdminToken } from '../lib/adminAuth';

test('Admin Auth & Sea Announcement Deactivation Safeguards', async (t) => {
  await t.test('1. Admin token generation and validation', () => {
    const token = generateAdminToken();
    assert.strictEqual(isValidAdminToken(token), true, 'Generated admin token must be valid');
    assert.strictEqual(isValidAdminToken('invalid-token-123'), false, 'Invalid token must be rejected');
    assert.strictEqual(isValidAdminToken(''), false, 'Empty token must be rejected');
    assert.strictEqual(isValidAdminToken(getAdminSecret()), true, 'Direct secret must be valid');
  });

  await t.test('2. Turning off announcement active flag completely suppresses active bulletin', () => {
    // 1. Create an announcement that is active
    db.updateSeaAnnouncement({
      id: 'test-announcement',
      title: 'Thông báo thử nghiệm',
      content: 'Nội dung thử nghiệm',
      active: true
    });

    const activeAnn = db.getActiveSeaAnnouncement();
    assert.ok(activeAnn, 'Active announcement must be found when active: true');
    assert.strictEqual(activeAnn?.title, 'Thông báo thử nghiệm');
    assert.strictEqual(activeAnn?.active, true);

    // 2. Now explicitly deactivate it
    db.updateSeaAnnouncement({
      id: 'test-announcement',
      title: 'Thông báo thử nghiệm',
      content: 'Nội dung thử nghiệm',
      active: false
    });

    // 3. getActiveSeaAnnouncement must return null!
    const deactivatedAnn = db.getActiveSeaAnnouncement();
    assert.strictEqual(deactivatedAnn, null, 'getActiveSeaAnnouncement must return null when active is false');

    // 4. getLatestSeaAnnouncement still returns the saved announcement so admin can see/edit it
    const latestAnn = db.getLatestSeaAnnouncement();
    assert.ok(latestAnn, 'Admin can still retrieve latest announcement');
    assert.strictEqual(latestAnn.title, 'Thông báo thử nghiệm');
    assert.strictEqual(latestAnn.active, false, 'Admin sees exact deactivated state');
  });
});
