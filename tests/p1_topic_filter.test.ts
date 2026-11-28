import { test, describe, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { db } from '../lib/db';
import { TOPICS } from '../lib/constants';

describe('P1 (b): Topic Labels when Writing & Filter when Fishing', () => {
  beforeEach(() => {
    db.resetToSeed();
  });

  test('Allows writing bottles with all 8 valid topic labels', () => {
    TOPICS.forEach((topic, idx) => {
      const bottle = db.createBottle({
        authorDevice: `author-${idx}`,
        text: `Tâm sự về chủ đề ${topic}`,
        topic,
        mood: 'Bình yên',
        allowShare: true
      });

      assert.equal(bottle.topic, topic);
      assert.equal(bottle.status, 'drifting');
    });
  });

  test('Filters bottles accurately by topic when fishing', () => {
    const reader = 'fisher-device-xyz';

    // Seed specific bottle for 'Áp lực thi cử'
    const examBottle = db.createBottle({
      authorDevice: 'student-1',
      text: 'Mai thi đại học rồi, lo lắng quá...',
      topic: 'Áp lực thi cử',
      mood: 'Lo âu',
      allowShare: true
    });

    // Fish with topic filter
    const fished = db.fishBottle(reader, 'Áp lực thi cử');
    assert.ok(fished);
    assert.equal(fished.topic, 'Áp lực thi cử');
    assert.equal(fished.id, examBottle.id);
  });

  test('Never returns author own bottle when fishing', () => {
    const author = 'self-fisher-dev';
    db.createBottle({
      authorDevice: author,
      text: 'Thư của chính tôi gửi',
      topic: 'Bản thân',
      mood: 'Bình yên',
      allowShare: true
    });

    // Fish 10 times, should never get own bottle
    for (let i = 0; i < 10; i++) {
      const fished = db.fishBottle(author);
      if (fished) {
        assert.notEqual(fished.authorDevice, author);
      }
    }
  });

  test('Never returns the same bottle twice to the same device', () => {
    const reader = 'single-reader-dev';

    const firstFish = db.fishBottle(reader);
    assert.ok(firstFish);

    // Fish again
    const secondFish = db.fishBottle(reader);
    if (secondFish) {
      assert.notEqual(secondFish.id, firstFish.id);
    }
  });
});
