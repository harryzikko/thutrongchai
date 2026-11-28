import { Bottle } from './types';

/**
 * Regex for Vietnamese phone numbers:
 * Matches formats like:
 * - 0912345678, 0987654321
 * - +84912345678, (+84) 912 345 678
 * - 0912 345 678, 0912.345.678, 0912-345-678, 091 234 56 78
 * - 024.3824.5678, (028) 38 234 567
 */
export const PHONE_REGEX =
  /(?:\+?84|0)(?:\s*\(0?\)\s*)?(?:[1-9]|(?:[2-9]\d{1,2}))(?:\s*[\.\-\s]?\d{2,4}){2,3}\b/g;

/**
 * Regex for URLs/links:
 * Matches http://, https://, www., and common domains
 */
export const URL_REGEX =
  /(?:https?:\/\/|www\.)[^\s<]+|(?:[a-zA-Z0-9-]+\.)+(?:com|vn|net|org|app|edu|gov|io|live|site|xyz|info)[^\s<]*/gi;

/**
 * Regex for Emails:
 */
export const EMAIL_REGEX =
  /[a-zA-Z0-9_.+-]+@[a-zA-Z0-9-]+\.[a-zA-Z0-9-.]+/gi;

/**
 * Automatically redacts phone numbers, URLs, and emails from text before generating share cards.
 */
export function maskSensitiveData(rawText: string): {
  maskedText: string;
  hasMasked: boolean;
} {
  if (!rawText) return { maskedText: '', hasMasked: false };

  let maskedText = rawText;
  let hasMasked = false;

  // Mask Emails first so email domain isn't double-hit by url
  if (EMAIL_REGEX.test(maskedText)) {
    hasMasked = true;
    maskedText = maskedText.replace(EMAIL_REGEX, '[Email đã ẩn]');
  }

  // Mask URLs
  if (URL_REGEX.test(maskedText)) {
    hasMasked = true;
    maskedText = maskedText.replace(URL_REGEX, '[Liên kết đã ẩn]');
  }

  // Mask Phone numbers
  if (PHONE_REGEX.test(maskedText)) {
    hasMasked = true;
    maskedText = maskedText.replace(PHONE_REGEX, '[Số điện thoại đã ẩn]');
  }

  return { maskedText, hasMasked };
}

/**
 * Determines whether a share card can be generated for a bottle:
 * - NEVER generate for flagged or removed bottles.
 * - Allowed for author's own bottles.
 * - Allowed for stranger's bottles ONLY if allowShare is true.
 */
export function canGenerateShareCard(
  bottle: Bottle,
  requesterDeviceId: string,
  isFlagged: boolean = false
): { allowed: boolean; reason?: string } {
  if (bottle.status === 'held' || bottle.status === 'removed' || isFlagged) {
    return {
      allowed: false,
      reason: 'Không thể tạo thẻ chia sẻ cho bức thư đang được giữ hoặc bị gắn cờ an toàn.'
    };
  }

  const isAuthor = bottle.authorDevice === requesterDeviceId;
  if (!isAuthor && !bottle.allowShare) {
    return {
      allowed: false,
      reason: 'Người viết không bật tính năng cho phép chia sẻ bức thư này.'
    };
  }

  return { allowed: true };
}
