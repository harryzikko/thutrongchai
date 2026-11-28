import { test, describe, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { db } from '../lib/db';

describe('P4: Journey Bottles (Chai hải trình), 5 Hops, Replies & Docking', () => {
  beforeEach(() => {
    db.resetToSeed();
  });

  describe('1. Creation of Journey Bottle with allowFar', () => {
    test('Creates journey bottle with mode="journey", allowFar=true, and initial distance', () => {
      const author = 'dev-journey-creator';
      const bottle = db.createBottle({
        authorDevice: author,
        text: 'Đêm nay thành phố mưa to lắm... Mình cảm thấy thật cô đơn...',
        topic: 'Cô đơn',
        mood: 'Buồn',
        allowFar: true,
        allowShare: true
      });

      assert.equal(bottle.mode, 'journey');
      assert.equal(bottle.allowFar, true);
      assert.equal(bottle.status, 'drifting');
      assert.equal(bottle.hopsCount, 0);
      assert.ok((bottle.distanceNauticalMiles || 0) >= 3);
    });
  });

  describe('2. 5-Hop Replies Chain & Automatic Docking', () => {
    test('Bottle drifts through 5 distinct devices and docks automatically on the 5th reply', () => {
      const author = 'dev-journey-author-hops';
      const bottle = db.createBottle({
        authorDevice: author,
        text: 'Lá thư gửi vào biển khơi tìm kiếm sự đồng điệu',
        topic: 'Tâm sự',
        mood: 'Mệt',
        allowFar: true
      });

      const responders = [
        'dev-stranger-1',
        'dev-stranger-2',
        'dev-stranger-3',
        'dev-stranger-4',
        'dev-stranger-5'
      ];

      // Hops 1 through 4: remains drifting
      for (let i = 0; i < 4; i++) {
        const res = db.addReplyToBottle({
          bottleId: bottle.id,
          authorDevice: responders[i],
          text: `Lời hồi đáp ấm áp từ người lạ số ${i + 1}`
        });

        assert.equal(res.success, true);
        assert.equal(res.bottle?.hopsCount, i + 1);
        assert.equal(res.bottle?.status, 'drifting');
        assert.ok((res.bottle?.distanceNauticalMiles || 0) > 3);
      }

      // 5th Hop: docks automatically
      const res5 = db.addReplyToBottle({
        bottleId: bottle.id,
        authorDevice: responders[4],
        text: 'Lời hồi đáp thứ 5 đưa chai cập bến bình minh'
      });

      assert.equal(res5.success, true);
      assert.equal(res5.bottle?.hopsCount, 5);
      assert.equal(res5.bottle?.status, 'docked', 'Bottle must dock after 5 replies');

      // Attempting 6th reply should be rejected because bottle has docked
      assert.throws(
        () => {
          db.addReplyToBottle({
            bottleId: bottle.id,
            authorDevice: 'dev-stranger-6',
            text: 'Thử gửi thêm lời nhắn thứ 6'
          });
        },
        /Chai thư đã cập bến hoặc không còn trôi dạt/
      );
    });

    test('Enforces maximum 140 characters per reply', () => {
      const author = 'dev-author-140';
      const stranger = 'dev-stranger-140';
      const bottle = db.createBottle({
        authorDevice: author,
        text: 'Chai kiểm tra độ dài hồi âm',
        topic: 'Khác',
        mood: 'Bình yên',
        allowFar: true
      });

      const longReply = 'a'.repeat(141);
      assert.throws(
        () => {
          db.addReplyToBottle({
            bottleId: bottle.id,
            authorDevice: stranger,
            text: longReply
          });
        },
        /Lời nhắn tối đa 140 ký tự/
      );
    });
  });

  describe('3. P2 Safety Engine Integration on Replies', () => {
    test('Tier 1 suicidal text in reply is held with caring response and NOT attached to the chain', () => {
      const author = 'dev-author-safety-t1';
      const stranger = 'dev-stranger-safety-t1';
      const bottle = db.createBottle({
        authorDevice: author,
        text: 'Cần một lời lắng nghe',
        topic: 'Cô đơn',
        mood: 'Buồn',
        allowFar: true
      });

      // Stranger replies with suicidal phrase
      const res = db.addReplyToBottle({
        bottleId: bottle.id,
        authorDevice: stranger,
        text: 'minh muon tu tu qua'
      });

      assert.equal(res.success, false);
      assert.equal(res.tier, 1);
      assert.equal(res.caring, true);

      // Verify no replies attached to bottle
      const replies = db.getBottleReplies(bottle.id);
      assert.equal(replies.length, 0, 'Tier 1 reply must not join the chain');
      assert.equal(bottle.hopsCount, 0);
    });

    test('Tier 3 abusive phrase throws error and increases device warning score', () => {
      const author = 'dev-author-safety-t3';
      const stranger = 'dev-stranger-safety-t3';
      const bottle = db.createBottle({
        authorDevice: author,
        text: 'Chai thử nghiệm tiêu chuẩn an toàn',
        topic: 'Khác',
        mood: 'Bình yên',
        allowFar: true
      });

      assert.throws(
        () => {
          db.addReplyToBottle({
            bottleId: bottle.id,
            authorDevice: stranger,
            text: 'do cho de bien di'
          });
        },
        /tiêu chuẩn an toàn/
      );

      const dev = db.getOrCreateDevice(stranger);
      assert.ok(dev.warningScore >= 1, 'Warning score must increment on Tier 3 violation');
    });
  });

  describe('4. Anonymity & Stranger Isolation Rules', () => {
    test('Author cannot reply to their own bottle', () => {
      const author = 'dev-self-reply';
      const bottle = db.createBottle({
        authorDevice: author,
        text: 'Chai thử chặn tự hồi âm',
        topic: 'Bản thân',
        mood: 'Bình yên',
        allowFar: true
      });

      assert.throws(
        () => {
          db.addReplyToBottle({
            bottleId: bottle.id,
            authorDevice: author,
            text: 'Tự khen mình'
          });
        },
        /Không thể thêm lời hồi đáp vào chai của chính mình/
      );
    });

    test('A device never fishes the same bottle twice and never fishes a bottle it already replied to', () => {
      const author = 'dev-author-no-repeat';
      const stranger = 'dev-stranger-repeat';

      const bottle = db.createBottle({
        authorDevice: author,
        text: 'Lá thư đơn độc trên đại dương',
        topic: 'Xa nhà',
        mood: 'Cô đơn',
        allowFar: true
      });

      // 1. Stranger fishes the bottle with topic 'Xa nhà'
      const fished1 = db.fishBottle(stranger, 'Xa nhà');
      assert.equal(fished1?.id, bottle.id);

      // 2. Stranger replies
      db.addReplyToBottle({
        bottleId: bottle.id,
        authorDevice: stranger,
        text: 'Cố lên bạn nhé, quê hương luôn nhớ bạn'
      });

      // 3. Stranger tries to fish again: cannot get the same bottle (returns null for topic 'Xa nhà')
      const fished2 = db.fishBottle(stranger, 'Xa nhà');
      assert.equal(fished2, null, 'Device must never fish the same bottle twice');
    });
  });

  describe('5. Author Reply Moderation (Hide/Unhide)', () => {
    test('Author can hide and unhide any reply; hidden replies are invisible to strangers', () => {
      const author = 'dev-author-hide';
      const stranger1 = 'dev-stranger-hide-1';
      const stranger2 = 'dev-stranger-hide-2';

      const bottle = db.createBottle({
        authorDevice: author,
        text: 'Tâm sự riêng tư cần hồi âm',
        topic: 'Gia đình',
        mood: 'Mệt',
        allowFar: true
      });

      const res = db.addReplyToBottle({
        bottleId: bottle.id,
        authorDevice: stranger1,
        text: 'Lời nhắn thứ nhất'
      });
      const replyId = res.reply!.id;

      // Author hides reply
      const okHide = db.hideBottleReply(bottle.id, replyId, author);
      assert.equal(okHide, true);

      // Stranger 2 viewing replies sees 0 replies (hidden filtered out)
      const strangerReplies = db.getBottleReplies(bottle.id, stranger2);
      assert.equal(strangerReplies.length, 0);

      // Author viewing replies sees 1 reply with isHidden=true
      const authorReplies = db.getBottleReplies(bottle.id, author);
      assert.equal(authorReplies.length, 1);
      assert.equal(authorReplies[0].isHidden, true);

      // Author unhides reply
      const okUnhide = db.unhideBottleReply(bottle.id, replyId, author);
      assert.equal(okUnhide, true);

      // Stranger now sees it again
      const strangerRepliesAfter = db.getBottleReplies(bottle.id, stranger2);
      assert.equal(strangerRepliesAfter.length, 1);
    });

    test('Non-author stranger cannot hide replies', () => {
      const author = 'dev-author-perms';
      const stranger1 = 'dev-stranger-perms-1';
      const stranger2 = 'dev-stranger-perms-2';

      const bottle = db.createBottle({
        authorDevice: author,
        text: 'Chai kiểm tra quyền hạn',
        topic: 'Khác',
        mood: 'Bình yên',
        allowFar: true
      });

      const res = db.addReplyToBottle({
        bottleId: bottle.id,
        authorDevice: stranger1,
        text: 'Lời nhắn'
      });

      assert.throws(
        () => {
          db.hideBottleReply(bottle.id, res.reply!.id, stranger2);
        },
        /Bạn không có quyền/
      );
    });
  });

  describe('6. Reported Bottles Stop Drifting Immediately', () => {
    test('Reporting a journey bottle transitions status to held and stops it from drifting', () => {
      const author = 'dev-author-reported';
      const stranger = 'dev-stranger-reporter';
      const nextPerson = 'dev-next-person';

      const bottle = db.createBottle({
        authorDevice: author,
        text: 'Chai có nội dung gây tranh cãi',
        topic: 'Khác',
        mood: 'Lo âu',
        allowFar: true
      });

      assert.equal(bottle.status, 'drifting');

      // Stranger reports the bottle
      const repRes = db.reportBottle(bottle.id, stranger, 'Spam hoặc vi phạm');
      assert.equal(repRes.success, true);
      assert.equal(bottle.status, 'held');

      // Next person attempts to fish: should NOT get the held bottle
      const fished = db.fishBottle(nextPerson);
      assert.notEqual(fished?.id, bottle.id, 'Reported bottle must stop drifting');
    });
  });

  describe('7. Docking After 7 Days via dailyReset', () => {
    test('Journey bottle docks after 7 days during dailyReset cron', () => {
      const author = 'dev-author-7days';
      const bottle = db.createBottle({
        authorDevice: author,
        text: 'Chai hành trình trôi dạt 7 ngày',
        topic: 'Tình cảm',
        mood: 'Buồn',
        allowFar: true
      });

      assert.equal(bottle.status, 'drifting');

      // Fast forward expiresAt to the past
      bottle.expiresAt = new Date(Date.now() - 1000).toISOString();

      // Trigger 03:00 daily reset
      const resetRes = db.dailyReset();
      assert.ok(resetRes.expiredCount >= 1);

      // Verify journey bottle docked, not just discarded
      assert.equal(bottle.status, 'docked', 'Journey bottle must dock after 7 days');

      // Author sees it in their docked journey bottles
      const dockedBottles = db.getDockedJourneyBottles(author);
      const found = dockedBottles.find(b => b.id === bottle.id);
      assert.ok(found, 'Docked bottle must be retrievable by author');
    });
  });
});
