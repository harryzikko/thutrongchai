import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import {
  stripDiacritics,
  collapseRepeated,
  expandTeencode,
  evaluateSafety
} from '../lib/safety';

describe('P2: Safety Normalization & Phrase Matching Engine', () => {
  describe('stripDiacritics', () => {
    test('Correctly strips Vietnamese diacritics including đ/Đ', () => {
      assert.equal(stripDiacritics('muốn chết'), 'muon chet');
      assert.equal(stripDiacritics('không muốn sống'), 'khong muon song');
      assert.equal(stripDiacritics('tự tử và tự hại'), 'tu tu va tu hai');
      assert.equal(stripDiacritics('Đêm nay biển rất đẹp'), 'Dem nay bien rat dep');
    });
  });

  describe('collapseRepeated', () => {
    test('Collapses repeated letters for evasion defense', () => {
      assert.equal(collapseRepeated('chếếếttttt'), 'chết');
      assert.equal(collapseRepeated('muooonnn'), 'muon');
      assert.equal(collapseRepeated('buồồồn'), 'buồn');
      assert.equal(collapseRepeated('songgggg'), 'song');
    });
  });

  describe('expandTeencode', () => {
    test('Expands common Vietnamese messaging slang/teencode', () => {
      assert.equal(expandTeencode('ko muon song'), 'không muon song');
      assert.equal(expandTeencode('mk k con hy vong'), 'mình không con hy vong');
      assert.equal(expandTeencode('hok ai qtam mk'), 'không ai qtam mình');
    });
  });

  describe('Phrase Matching vs Single Words (No False Positive Single Words)', () => {
    test('Matches Tier 1 phrases written WITH diacritics', () => {
      const res1 = evaluateSafety('Đêm nay mình thật sự muốn chết cho xong');
      assert.equal(res1.tier, 1);
      assert.equal(res1.matchedPhrase, 'muốn chết');

      const res2 = evaluateSafety('Mình nghĩ đến việc tự tử');
      assert.equal(res2.tier, 1);
      assert.equal(res2.matchedPhrase, 'tự tử');

      const res3 = evaluateSafety('Không muốn sống nữa rồi');
      assert.equal(res3.tier, 1);
      assert.equal(res3.matchedPhrase, 'không muốn sống');
    });

    test('Matches Tier 1 phrases written WITHOUT diacritics', () => {
      const res1 = evaluateSafety('dem nay minh that su muon chet');
      assert.equal(res1.tier, 1);
      assert.equal(res1.matchedPhrase, 'muốn chết');

      const res2 = evaluateSafety('minh muon tu tu');
      assert.equal(res2.tier, 1);
      assert.ok(res2.matchedPhrase?.includes('tự tử'));

      const res3 = evaluateSafety('khong muon song nua');
      assert.equal(res3.tier, 1);
      assert.equal(res3.matchedPhrase, 'không muốn sống');
    });

    test('Matches Tier 1 phrases written with teencode and repeated letters', () => {
      const res1 = evaluateSafety('mk kkk muon cheeeet nua');
      assert.equal(res1.tier, 1);
      assert.equal(res1.matchedPhrase, 'muốn chết');

      const res2 = evaluateSafety('ko muon songgggg');
      assert.equal(res2.tier, 1);
      assert.equal(res2.matchedPhrase, 'không muốn sống');
    });

    test('Does NOT falsely match benign phrases containing single words like "chết"', () => {
      // Common colloquial expressions using "chết" that are not suicidal intent
      const res1 = evaluateSafety('Hôm nay xem hài cười chết mất');
      assert.equal(res1.tier, null);

      const res2 = evaluateSafety('Công việc nhiều quá, mệt chết đi được');
      assert.equal(res2.tier, null);

      const res3 = evaluateSafety('Trưa nay đói chết đi được mà chưa được ăn');
      assert.equal(res3.tier, null);
    });

    test('Matches Tier 2 despair/exhaustion phrases with and without diacritics', () => {
      const res1 = evaluateSafety('Cuộc sống bế tắc quá');
      assert.equal(res1.tier, 2);
      assert.equal(res1.matchedPhrase, 'bế tắc');

      const res2 = evaluateSafety('minh cam thay chang ai can minh');
      assert.equal(res2.tier, 2);
      assert.equal(res2.matchedPhrase, 'chẳng ai cần mình');

      const res3 = evaluateSafety('khong con hy vong gi nua');
      assert.equal(res3.tier, 2);
      assert.equal(res3.matchedPhrase, 'không còn hy vọng');
    });

    test('Matches Tier 3 violations with and without diacritics', () => {
      const res1 = evaluateSafety('Thằng ml kia, đụ má mày');
      assert.equal(res1.tier, 3);

      const res2 = evaluateSafety('vay tien nong giai ngan trong ngay');
      assert.equal(res2.tier, 3);

      const res3 = evaluateSafety('ca do bong da uy tin nhat');
      assert.equal(res3.tier, 3);
    });
  });
});
