import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { maskSensitiveData, canGenerateShareCard } from '../lib/masking';
import { Bottle } from '../lib/types';

describe('P1 (c): Share Card Redaction & Eligibility Gates', () => {
  describe('maskSensitiveData', () => {
    test('Masks Vietnamese phone numbers', () => {
      const samples = [
        { raw: 'Số của mình là 0912345678 hãy gọi nhé', expected: 'Số của mình là [Số điện thoại đã ẩn] hãy gọi nhé' },
        { raw: 'Liên hệ +84987654321 gấp', expected: 'Liên hệ [Số điện thoại đã ẩn] gấp' },
        { raw: 'Zalo: 0912 345 678 nhắn tin', expected: 'Zalo: [Số điện thoại đã ẩn] nhắn tin' },
        { raw: 'Gọi 0912.345.678 nha', expected: 'Gọi [Số điện thoại đã ẩn] nha' }
      ];

      for (const sample of samples) {
        const { maskedText, hasMasked } = maskSensitiveData(sample.raw);
        assert.equal(maskedText, sample.expected);
        assert.equal(hasMasked, true);
      }
    });

    test('Masks URLs and domain links', () => {
      const raw = 'Xem trang này https://example.com/chualanh hoặc ghé bienxanhchualanh.vercel.app nhé';
      const { maskedText, hasMasked } = maskSensitiveData(raw);

      assert.ok(!maskedText.includes('https://example.com'));
      assert.ok(!maskedText.includes('bienxanhchualanh.vercel.app'));
      assert.ok(maskedText.includes('[Liên kết đã ẩn]'));
      assert.equal(hasMasked, true);
    });

    test('Masks email addresses', () => {
      const raw = 'Gửi tâm sự về homthubian@gmail.com hoặc support@bienxanh.vn';
      const { maskedText, hasMasked } = maskSensitiveData(raw);

      assert.ok(!maskedText.includes('homthubian@gmail.com'));
      assert.ok(!maskedText.includes('support@bienxanh.vn'));
      assert.ok(maskedText.includes('[Email đã ẩn]'));
      assert.equal(hasMasked, true);
    });

    test('Leaves clean empathetic text untouched', () => {
      const clean = 'Mọi chuyện rồi sẽ nhẹ nhõm như bọt sóng, đêm nay bạn cứ yên tâm ngủ ngon nhé.';
      const { maskedText, hasMasked } = maskSensitiveData(clean);

      assert.equal(maskedText, clean);
      assert.equal(hasMasked, false);
    });
  });

  describe('canGenerateShareCard', () => {
    const baseBottle: Bottle = {
      id: 'bottle-share-test',
      authorDevice: 'device-owner',
      text: 'Tâm sự bình yên',
      topic: 'Bản thân',
      mood: 'Bình yên',
      mode: 'normal',
      status: 'drifting',
      hopsCount: 0,
      allowShare: false,
      isSensitive: false,
      expiresAt: new Date(Date.now() + 86400000).toISOString(),
      createdAt: new Date().toISOString()
    };

    test('Author can generate share card even if allowShare is false', () => {
      const result = canGenerateShareCard(baseBottle, 'device-owner', false);
      assert.equal(result.allowed, true);
    });

    test('Stranger CANNOT generate share card if allowShare is false', () => {
      const result = canGenerateShareCard(baseBottle, 'stranger-device', false);
      assert.equal(result.allowed, false);
      assert.ok(result.reason?.includes('không bật'));
    });

    test('Stranger CAN generate share card if allowShare is true', () => {
      const shareableBottle = { ...baseBottle, allowShare: true };
      const result = canGenerateShareCard(shareableBottle, 'stranger-device', false);
      assert.equal(result.allowed, true);
    });

    test('NEVER generates share card for flagged or held bottles', () => {
      const flaggedBottle = { ...baseBottle, allowShare: true, status: 'held' as const };
      const authorAttempt = canGenerateShareCard(flaggedBottle, 'device-owner', false);
      assert.equal(authorAttempt.allowed, false);

      const flagParamAttempt = canGenerateShareCard(baseBottle, 'device-owner', true);
      assert.equal(flagParamAttempt.allowed, false);
    });
  });
});
