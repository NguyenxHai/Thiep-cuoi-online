import { z } from 'zod';
import type { CreateWishInput } from '../types/wish.types.js';

/**
 * Bộ kiểm tra tính hợp lệ cho dữ liệu Sổ lưu bút và Xác nhận tham dự (Wishes).
 * Giới hạn chặt chẽ độ dài tên (< 50 ký tự) và lời chúc (<= 500 ký tự) ngay tại cổng tiếp nhận.
 */

export const MAX_WISH_GUEST_NAME_LENGTH = 50;
export const MAX_WISH_MESSAGE_LENGTH = 500;

export const createWishSchema = z
  .object({
    wedding_id: z.string().uuid('Định danh hồ sơ đám cưới không hợp lệ'),
    guest_name: z
      .string()
      .trim()
      .min(1, 'Vui lòng nhập tên của bạn')
      .max(MAX_WISH_GUEST_NAME_LENGTH, `Tên khách mời tối đa ${MAX_WISH_GUEST_NAME_LENGTH} ký tự`),
    guest_phone: z
      .string()
      .trim()
      .max(20, 'Số điện thoại tối đa 20 ký tự')
      .nullable()
      .optional(),
    event_side: z.enum(['groom', 'bride', 'both']).default('both'),
    message: z
      .string()
      .trim()
      .max(MAX_WISH_MESSAGE_LENGTH, `Lời chúc tối đa ${MAX_WISH_MESSAGE_LENGTH} ký tự`)
      .nullable()
      .optional(),
    attendance_status: z.enum(['attending', 'not_attending', 'maybe']),
    number_of_guests: z
      .number()
      .int('Số lượng người đi cùng phải là số nguyên')
      .min(0, 'Số lượng người đi cùng không được âm')
      .max(20, 'Số lượng người đi cùng tối đa 20 người mỗi lượt phản hồi'),
  })
  .superRefine((data, ctx) => {
    if (data.attendance_status === 'attending' && data.number_of_guests < 1) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['number_of_guests'],
        message: 'Khi xác nhận có tham dự, số lượng người tham dự phải từ 1 trở lên',
      });
    }
  })
  .transform((data) => ({
    ...data,
    // Chuẩn hóa số lượng người về 0 nếu khách chọn không thể tham dự
    number_of_guests: data.attendance_status === 'not_attending' ? 0 : data.number_of_guests,
    guest_phone: data.guest_phone ? data.guest_phone : null,
    // Cho phép lời chúc để trống khi khách chỉ xác nhận tham dự
    message: data.message && data.message.length > 0 ? data.message : null,
  }));

/**
 * Kiểm tra và chuẩn hóa dữ liệu gửi lời chúc mới của khách mời.
 */
export function validateCreateWishInput(input: CreateWishInput): CreateWishInput {
  return createWishSchema.parse(input);
}
