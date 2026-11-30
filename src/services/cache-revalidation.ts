import { revalidatePath, revalidateTag } from 'next/cache';

/**
 * Làm mới bộ đệm trang thiệp cưới ngay lập tức khi chủ thiệp hoặc quản trị viên cập nhật thông tin.
 */
export function revalidateWeddingCache(options: { slug?: string | null; weddingId?: string | null }): void {
  const { slug, weddingId } = options;
  try {
    if (slug?.trim()) {
      const cleanSlug = slug.trim();
      revalidateTag(`wedding:${cleanSlug}`, { expire: 0 });
      revalidatePath(`/thiep/${cleanSlug}`);
      revalidatePath(`/${cleanSlug}`);
    }
    if (weddingId?.trim()) {
      revalidateTag(`wedding-id:${weddingId.trim()}`, { expire: 0 });
    }
  } catch {
    // Bỏ qua khi chạy ngoài ngữ cảnh yêu cầu Next.js (ví dụ kịch bản kiểm thử độc lập)
  }
}

/**
 * Làm mới bộ đệm kho mẫu và bảng giá chung trên trang chủ ngay sau khi quản trị viên chỉnh sửa.
 */
export function revalidateCatalogAndPricingCache(): void {
  try {
    revalidateTag('templates', { expire: 0 });
    revalidateTag('pricing', { expire: 0 });
    revalidatePath('/');
    revalidatePath('/templates');
  } catch {
    // Bỏ qua khi chạy ngoài ngữ cảnh yêu cầu Next.js
  }
}

/**
 * Làm mới đồng bộ bộ nhớ đệm cho danh sách kho mẫu, đường dẫn chi tiết của mẫu vừa cập nhật/xuất bản
 * và các trang xem thử đang tham chiếu mẫu đó.
 */
export function revalidateTemplateCache(
  options: {
    slug?: string | null;
    previousSlug?: string | null;
    weddingSlugs?: string[];
  } = {},
): void {
  try {
    revalidateTag('templates', { expire: 0 });
    revalidatePath('/');
    revalidatePath('/templates');

    const templateSlugs = new Set<string>();
    if (options.slug?.trim()) {
      templateSlugs.add(options.slug.trim().toLowerCase());
    }
    if (options.previousSlug?.trim()) {
      templateSlugs.add(options.previousSlug.trim().toLowerCase());
    }

    for (const templateSlug of templateSlugs) {
      revalidateTag(`template:${templateSlug}`, { expire: 0 });
      revalidatePath(`/templates/${templateSlug}`);
    }

    for (const weddingSlug of options.weddingSlugs ?? []) {
      const cleanWeddingSlug = weddingSlug.trim();
      if (cleanWeddingSlug) {
        revalidateWeddingCache({ slug: cleanWeddingSlug });
      }
    }
  } catch {
    // Bỏ qua khi chạy ngoài ngữ cảnh yêu cầu Next.js
  }
}

/**
 * Làm mới bộ nhớ đệm các trang thiệp và danh mục nhạc mỗi khi Kho nhạc dùng chung có cập nhật (thêm, sửa, lưu trữ/xóa).
 */
export function revalidateMusicLibraryCache(): void {
  try {
    revalidateTag('music-tracks', { expire: 0 });
  } catch {
    // Bỏ qua khi chạy ngoài ngữ cảnh yêu cầu Next.js
  }
}
