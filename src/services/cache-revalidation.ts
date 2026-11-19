import { revalidatePath, revalidateTag } from 'next/cache';

/**
 * Làm mới bộ đệm trang thiệp cưới ngay lập tức khi chủ thiệp hoặc quản trị viên cập nhật thông tin.
 */
export function revalidateWeddingCache(options: { slug?: string | null; weddingId?: string | null }): void {
  const { slug, weddingId } = options;
  try {
    if (slug?.trim()) {
      const cleanSlug = slug.trim();
      revalidateTag(`wedding:${cleanSlug}`);
      revalidatePath(`/thiep/${cleanSlug}`);
      revalidatePath(`/${cleanSlug}`);
    }
    if (weddingId?.trim()) {
      revalidateTag(`wedding-id:${weddingId.trim()}`);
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
    revalidateTag('templates');
    revalidateTag('pricing');
    revalidatePath('/');
  } catch {
    // Bỏ qua khi chạy ngoài ngữ cảnh yêu cầu Next.js
  }
}
