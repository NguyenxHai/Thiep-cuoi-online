import type { TypedSupabaseClient } from '../config/supabase-client.js';
import type { ServiceResult } from '../types/common.types.js';
import type { CreateWishInput, WishQueryOptions, WishRecord } from '../types/wish.types.js';
import { validateCreateWishInput } from '../validators/wish.validator.js';
import { WeddingRepository } from './wedding.repository.js';

/**
 * Lớp truy xuất Sổ lưu bút và Xác nhận tham dự (Wishes).
 */
export class WishRepository {
  private readonly weddingRepository: WeddingRepository;

  constructor(private readonly client: TypedSupabaseClient) {
    this.weddingRepository = new WeddingRepository(client);
  }

  /**
   * Gửi lời chúc và xác nhận tham dự mới của khách mời.
   */
  async createWish(input: CreateWishInput): Promise<ServiceResult<WishRecord>> {
    let validated: CreateWishInput;
    try {
      validated = validateCreateWishInput(input);
    } catch (err) {
      return {
        data: null,
        error: err instanceof Error ? err.message : 'Thông tin lời chúc không hợp lệ.',
      };
    }

    const { data, error } = await this.client
      .from('wishes')
      .insert({
        wedding_id: validated.wedding_id,
        guest_name: validated.guest_name,
        guest_phone: validated.guest_phone ?? null,
        event_side: validated.event_side ?? 'both',
        message: validated.message ?? null,
        attendance_status: validated.attendance_status,
        number_of_guests: validated.number_of_guests,
      })
      .select('*')
      .single();

    if (error) {
      return { data: null, error: `Không thể gửi lời chúc: ${error.message}` };
    }

    return { data, error: null };
  }

  /**
   * Lấy danh sách lời chúc của một đám cưới theo thứ tự mới nhất.
   */
  async listWishesByWeddingId(
    weddingId: string,
    options: WishQueryOptions = {},
  ): Promise<ServiceResult<WishRecord[]>> {
    const onlyApproved = options.only_approved ?? true;
    const onlyWithMessage = options.only_with_message ?? false;
    const limit = options.limit ?? 50;
    const offset = options.offset ?? 0;

    let query = this.client
      .from('wishes')
      .select('*')
      .eq('wedding_id', weddingId)
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (onlyApproved) {
      query = query.eq('is_approved', true);
    }

    if (onlyWithMessage) {
      query = query.not('message', 'is', null);
    }

    if (options.event_side) {
      query = query.eq('event_side', options.event_side);
    }

    if (options.attendance_status) {
      query = query.eq('attendance_status', options.attendance_status);
    }

    const { data, error } = await query;

    if (error) {
      return { data: null, error: `Không thể tải danh sách lời chúc: ${error.message}` };
    }

    return { data: data ?? [], error: null };
  }

  /**
   * Ẩn hoặc hiện lời chúc phục vụ kiểm duyệt nội dung hiển thị công khai.
   */
  async setWishApproval(
    wishId: string,
    isApproved: boolean,
  ): Promise<ServiceResult<WishRecord>> {
    const { data, error } = await this.client
      .from('wishes')
      .update({ is_approved: isApproved })
      .eq('id', wishId)
      .select('*')
      .single();

    if (error) {
      return {
        data: null,
        error: `Không thể cập nhật trạng thái hiển thị lời chúc: ${error.message}`,
      };
    }

    return { data, error: null };
  }

  /**
   * Cho phép chủ thiệp dùng mã bảo mật để ẩn hoặc hiện lời chúc trên thiệp của mình.
   */
  async setWishApprovalWithPasscode(
    weddingId: string,
    wishId: string,
    passcode: string,
    isApproved: boolean,
  ): Promise<ServiceResult<WishRecord>> {
    const authResult = await this.weddingRepository.verifyPasscode(weddingId, passcode);
    if (authResult.error) {
      return { data: null, error: authResult.error };
    }
    if (!authResult.data) {
      return { data: null, error: 'Mã bảo mật quản lý thiệp không chính xác.' };
    }

    const { data, error } = await this.client
      .from('wishes')
      .update({ is_approved: isApproved })
      .eq('id', wishId)
      .eq('wedding_id', weddingId)
      .select('*')
      .single();

    if (error) {
      return {
        data: null,
        error: `Không thể cập nhật trạng thái hiển thị lời chúc: ${error.message}`,
      };
    }

    return { data, error: null };
  }

  /**
   * Lấy toàn bộ phản hồi xác nhận tham dự của một đám cưới để phục vụ thống kê bàn tiệc.
   */
  async listAllAttendanceRecords(weddingId: string): Promise<ServiceResult<WishRecord[]>> {
    const { data, error } = await this.client
      .from('wishes')
      .select('*')
      .eq('wedding_id', weddingId)
      .order('created_at', { ascending: false });

    if (error) {
      return { data: null, error: `Không thể tải dữ liệu thống kê tham dự: ${error.message}` };
    }

    return { data: data ?? [], error: null };
  }

  /**
   * Cho phép chủ thiệp dùng mã bảo mật để xem toàn bộ danh sách khách xác nhận tham dự.
   */
  async listAllAttendanceRecordsWithPasscode(
    weddingId: string,
    passcode: string,
  ): Promise<ServiceResult<WishRecord[]>> {
    const authResult = await this.weddingRepository.verifyPasscode(weddingId, passcode);
    if (authResult.error) {
      return { data: null, error: authResult.error };
    }
    if (!authResult.data) {
      return { data: null, error: 'Mã bảo mật quản lý thiệp không chính xác.' };
    }

    return this.listAllAttendanceRecords(weddingId);
  }
}
