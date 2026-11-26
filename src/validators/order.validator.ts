import { z } from 'zod';
import type { CreateOrderInput } from '../types/order.types.js';

/**
 * Bộ kiểm tra dữ liệu đầu vào khi khách gửi yêu cầu đặt làm mẫu thiệp.
 */

const PHONE_ALLOWED_REGEX = /^[0-9+\-\s().]{8,20}$/;

function normalizePhoneDigits(raw: string): string {
  return raw.replace(/[\s\-().]/g, '');
}

export const createOrderSchema = z.object({
  template_id: z.string().uuid('Định danh mẫu thiệp không hợp lệ').nullable().optional(),
  template_slug: z.string().trim().min(2, 'Thiếu thông tin mẫu thiệp').max(120),
  template_name: z.string().trim().min(2, 'Thiếu tên mẫu thiệp').max(200),
  package_type: z.enum(['basic', 'premium', 'vip'], {
    errorMap: () => ({
      message: 'Vui lòng chọn Gói Cơ bản (199k), Gói Nâng cao hoặc Gói Premium (799k)',
    }),
  }),
  customer_name: z
    .string()
    .trim()
    .min(2, 'Vui lòng nhập họ tên ít nhất 2 ký tự')
    .max(100, 'Họ tên tối đa 100 ký tự'),
  customer_zalo_phone: z
    .string()
    .trim()
    .min(9, 'Vui lòng nhập số điện thoại Zalo hợp lệ')
    .max(20, 'Số điện thoại Zalo không hợp lệ')
    .refine((value) => PHONE_ALLOWED_REGEX.test(value), 'Số điện thoại Zalo chỉ được chứa chữ số')
    .refine((value) => {
      const normalized = normalizePhoneDigits(value);
      const digitCount = normalized.startsWith('+') ? normalized.slice(1) : normalized;
      return /^\d{9,15}$/.test(digitCount);
    }, 'Số điện thoại Zalo cần có từ 9 đến 15 chữ số'),
  custom_idea: z
    .string()
    .trim()
    .max(1000, 'Ghi chú ý tưởng thiết kế tối đa 1000 ký tự')
    .nullable()
    .optional(),
});

/**
 * Kiểm tra và chuẩn hóa dữ liệu đặt làm thiệp cưới.
 */
export function validateCreateOrderInput(input: CreateOrderInput): CreateOrderInput {
  return createOrderSchema.parse(input);
}
