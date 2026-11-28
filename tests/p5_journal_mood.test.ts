import { test, describe, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { db } from '../lib/db';

describe('P5: Weekly Mood Line Chart, Warm Replies & Journal Summary', () => {
  beforeEach(() => {
    db.resetToSeed();
  });

  describe('1. Weekly Mood Wave History & Dominant Mood', () => {
    test('Returns 7 continuous days ending on today with tide coordinates', () => {
      const deviceId = 'dev-mood-wave-user';
      const today = new Date().toISOString().slice(0, 10);

      // Log moods on today and 2 days ago
      db.recordDailyMood(deviceId, 'Bình yên');

      const weekly = db.getWeeklyMoodHistory(deviceId);
      assert.equal(weekly.days.length, 7, 'Must return exactly 7 days');

      // The last day must be today
      const lastDay = weekly.days[6];
      assert.equal(lastDay.date, today);
      assert.equal(lastDay.mood, 'Bình yên');
      assert.equal(lastDay.score, 75);

      // Verify day of week labels exist in Vietnamese convention
      const validDays = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];
      weekly.days.forEach(d => {
        assert.ok(validDays.includes(d.dayOfWeek));
        assert.ok(d.score >= 0 && d.score <= 100);
      });

      // Dominant mood and summary title
      assert.equal(weekly.dominantMood, 'Bình yên');
      assert.ok(weekly.summaryTitle.includes('Bình yên'));
      assert.equal(weekly.summaryBadge, 'êm ả');
    });

    test('Adapts summary title and badge dynamically when dominant mood is Vui or Mệt', () => {
      const deviceId = 'dev-joyful-user';
      db.recordDailyMood(deviceId, 'Vui');

      const weekly = db.getWeeklyMoodHistory(deviceId);
      assert.equal(weekly.dominantMood, 'Vui');
      assert.ok(weekly.summaryTitle.includes('Hy vọng'));
      assert.equal(weekly.summaryBadge, 'lấp lánh');
    });
  });

  describe('2. Warm Replies Received ("Lời ấm áp từ biển xa")', () => {
    test('Collects replies received across author bottles with sender tags and counts', () => {
      const author = 'dev-warm-author';
      const stranger1 = 'dev-stranger-warm-1';
      const stranger2 = 'dev-stranger-warm-2';

      // Author creates a journey bottle
      const bottle = db.createBottle({
        authorDevice: author,
        text: 'Cần một chút ấm áp đêm mưa',
        topic: 'Tình cảm',
        mood: 'Buồn',
        allowFar: true
      });

      // Strangers reply
      db.addReplyToBottle({
        bottleId: bottle.id,
        authorDevice: stranger1,
        text: 'Mọi chuyện rồi sẽ qua thôi bạn ơi'
      });
      db.addReplyToBottle({
        bottleId: bottle.id,
        authorDevice: stranger2,
        text: 'Bạn đã làm rất tốt rồi'
      });

      const warmReplies = db.getWarmRepliesReceived(author);
      assert.equal(warmReplies.length, 2);
      assert.equal(warmReplies[0].text, 'Mọi chuyện rồi sẽ qua thôi bạn ơi');
      assert.ok(warmReplies[0].senderTag.includes('•'));
      assert.ok(warmReplies[0].heartsCount >= 1);
    });

    test('Provides comforting sample sea notes when author has no replies yet', () => {
      const newAuthor = 'dev-brand-new-author';
      const warmReplies = db.getWarmRepliesReceived(newAuthor);

      assert.ok(warmReplies.length >= 2, 'Must provide sample warm sea notes so card is never empty or sad');
      assert.ok(warmReplies[0].text.includes('giông bão'));
      assert.ok(warmReplies[0].heartsCount >= 10);
    });

    test('Author hidden replies are excluded from warm replies list', () => {
      const author = 'dev-hide-warm-author';
      const stranger = 'dev-stranger-hide-warm';

      const bottle = db.createBottle({
        authorDevice: author,
        text: 'Chai thử ẩn lời nhắn',
        topic: 'Gia đình',
        mood: 'Mệt',
        allowFar: true
      });

      const res = db.addReplyToBottle({
        bottleId: bottle.id,
        authorDevice: stranger,
        text: 'Lời nhắn này sắp bị ẩn'
      });

      // Hide the reply
      db.hideBottleReply(bottle.id, res.reply!.id, author);

      // getWarmRepliesReceived filters out isHidden
      const warmReplies = db.getWarmRepliesReceived(author);
      const found = warmReplies.find(r => r.id === res.reply!.id);
      assert.equal(found, undefined, 'Hidden reply must not show in warm replies list');
    });
  });

  describe('3. Thanking Warm Replies & Journal Stats', () => {
    test('thankWarmReply increments hearts count and records gratitude', () => {
      const author = 'dev-thank-author';
      const stranger = 'dev-thank-stranger';

      const bottle = db.createBottle({
        authorDevice: author,
        text: 'Thử gửi lời cảm ơn',
        topic: 'Bản thân',
        mood: 'Bình yên',
        allowFar: true
      });

      const res = db.addReplyToBottle({
        bottleId: bottle.id,
        authorDevice: stranger,
        text: 'Chúc bạn một đêm ngon giấc'
      });

      const replyId = res.reply!.id;
      const initialHearts = res.reply!.heartsCount || 0;

      const ok = db.thankWarmReply(replyId);
      assert.equal(ok, true);

      const updatedReplies = db.getBottleReplies(bottle.id);
      const updated = updatedReplies.find(r => r.id === replyId);
      assert.equal(updated?.heartsCount, initialHearts + 1);
    });

    test('getJournalSummary accurately tallies sent, drifting, and empathy counts', () => {
      const author = 'dev-journal-summary-user';

      db.createBottle({
        authorDevice: author,
        text: 'Chai 1 đang trôi',
        topic: 'Công việc',
        mood: 'Mệt',
        allowFar: true
      });

      db.createBottle({
        authorDevice: author,
        text: 'Chai 2 đã niêm phong hẹn giờ',
        topic: 'Bản thân',
        mood: 'Bình yên',
        mode: 'timed',
        durationDays: 30
      });

      const summary = db.getJournalSummary(author);
      assert.equal(summary.sentCount, 2);
      assert.equal(summary.driftingCount, 1);
      assert.ok(summary.empathyCount >= 12);
    });
  });
});
