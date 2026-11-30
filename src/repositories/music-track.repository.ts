import type { TypedSupabaseClient } from '../config/supabase-client.js';
import type { ServiceResult } from '../types/common.types.js';
import type { Database, MusicTrackMoodTag, MusicTrackRecord, MusicTrackStatus } from '../types/database.types.js';

export type MusicTrackInsert = Database['public']['Tables']['music_tracks']['Insert'];
export type MusicTrackUpdate = Database['public']['Tables']['music_tracks']['Update'];

export interface MusicTrackFilters {
  mood_tag?: MusicTrackMoodTag | string | null;
  status?: MusicTrackStatus | string | null;
}

export interface TrackUsageSummary {
  inTemplates: number;
  inWeddings: number;
  total: number;
}

/**
 * Kho dữ liệu quản lý các bản ghi bài hát trong bảng music_tracks
 */
export class MusicTrackRepository {
  constructor(private readonly client: TypedSupabaseClient) { }

  /**
   * Lấy danh sách các bài hát trong kho (hỗ trợ lọc theo giai điệu mood_tag và trạng thái status)
   */
  async listTracks(filters?: MusicTrackFilters): Promise<ServiceResult<MusicTrackRecord[]>> {
    try {
      let query = this.client
        .from('music_tracks')
        .select('*')
        .order('sort_order', { ascending: true })
        .order('created_at', { ascending: false });

      if (filters?.mood_tag && filters.mood_tag !== 'all') {
        query = query.eq('mood_tag', filters.mood_tag as MusicTrackMoodTag);
      }

      if (filters?.status && filters.status !== 'all') {
        query = query.eq('status', filters.status as MusicTrackStatus);
      }

      const { data, error } = await query;

      if (error) {
        return { data: null, error: error.message };
      }

      return { data: (data as MusicTrackRecord[]) ?? [], error: null };
    } catch (err) {
      return {
        data: null,
        error: err instanceof Error ? err.message : 'Lỗi truy xuất danh sách nhạc',
      };
    }
  }

  /**
   * Lấy chi tiết một bài hát theo định danh ID
   */
  async getTrackById(id: string): Promise<ServiceResult<MusicTrackRecord>> {
    try {
      const { data, error } = await this.client
        .from('music_tracks')
        .select('*')
        .eq('id', id)
        .maybeSingle();

      if (error) {
        return { data: null, error: error.message };
      }

      if (!data) {
        return { data: null, error: 'Không tìm thấy bản ghi bài hát trong kho' };
      }

      return { data: data as MusicTrackRecord, error: null };
    } catch (err) {
      return {
        data: null,
        error: err instanceof Error ? err.message : 'Lỗi truy vấn bài hát',
      };
    }
  }

  /**
   * Thêm một bài hát mới vào kho
   */
  async createTrack(payload: MusicTrackInsert): Promise<ServiceResult<MusicTrackRecord>> {
    try {
      const { data, error } = await this.client
        .from('music_tracks')
        .insert(payload)
        .select('*')
        .single();

      if (error || !data) {
        return { data: null, error: error?.message || 'Không thể tạo mới bài hát' };
      }

      return { data: data as MusicTrackRecord, error: null };
    } catch (err) {
      return {
        data: null,
        error: err instanceof Error ? err.message : 'Lỗi thêm bài hát vào kho',
      };
    }
  }

  /**
   * Cập nhật thông tin bài hát
   */
  async updateTrack(id: string, payload: MusicTrackUpdate): Promise<ServiceResult<MusicTrackRecord>> {
    try {
      const { data, error } = await this.client
        .from('music_tracks')
        .update(payload)
        .eq('id', id)
        .select('*')
        .single();

      if (error || !data) {
        return { data: null, error: error?.message || 'Không thể cập nhật bài hát' };
      }

      return { data: data as MusicTrackRecord, error: null };
    } catch (err) {
      return {
        data: null,
        error: err instanceof Error ? err.message : 'Lỗi cập nhật bài hát',
      };
    }
  }

  /**
   * Xóa hẳn bài hát khỏi cơ sở dữ liệu
   */
  async deleteTrack(id: string): Promise<{ success: boolean; error: string | null }> {
    try {
      const { error } = await this.client
        .from('music_tracks')
        .delete()
        .eq('id', id);

      if (error) {
        return { success: false, error: error.message };
      }

      return { success: true, error: null };
    } catch (err) {
      return {
        success: false,
        error: err instanceof Error ? err.message : 'Lỗi xóa bài hát',
      };
    }
  }

  /**
   * Kiểm tra mức độ sử dụng của bài hát trong templates và weddings:
   * Nếu có bất kỳ mẫu hoặc thiệp cưới nào đang dùng -> không được xóa cứng mà phải chuyển sang 'archived'.
   */
  async countTrackUsage(trackId: string, storagePath?: string): Promise<TrackUsageSummary> {
    let inTemplates = 0;
    let inWeddings = 0;

    try {
      // 1. Kiểm tra trong templates (tương thích cả bảng đã có hoặc chưa có cột config)
      let { data: templates, error: tplErr } = await this.client
        .from('templates')
        .select('id, default_config, config');

      if (tplErr && /config/i.test(tplErr.message)) {
        const retry = await this.client
          .from('templates')
          .select('id, default_config');
        templates = retry.data as typeof templates;
        tplErr = retry.error;
      }

      if (Array.isArray(templates)) {
        for (const t of templates) {
          const cfgStr = JSON.stringify(t.config ?? {}) + JSON.stringify(t.default_config ?? {});
          if (cfgStr.includes(trackId) || (storagePath && cfgStr.includes(storagePath))) {
            inTemplates += 1;
          }
        }
      }

      // 2. Kiểm tra trong weddings
      const { data: weddings } = await this.client
        .from('weddings')
        .select('id, custom_config, music_url');

      if (Array.isArray(weddings)) {
        for (const w of weddings) {
          const wStr = JSON.stringify(w.custom_config ?? {}) + String(w.music_url ?? '');
          if (wStr.includes(trackId) || (storagePath && wStr.includes(storagePath))) {
            inWeddings += 1;
          }
        }
      }
    } catch {
      // Bỏ qua lỗi truy vấn phụ, nếu lỗi xem như an toàn không được xóa cứng
      return { inTemplates: 1, inWeddings: 0, total: 1 };
    }

    return {
      inTemplates,
      inWeddings,
      total: inTemplates + inWeddings,
    };
  }
}
