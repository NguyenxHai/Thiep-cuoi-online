import { NextResponse, type NextRequest } from 'next/server';
import { loadRenderedWedding } from '@/services/wedding-data-loader';

/**
 * Cổng API trả về toàn bộ thông tin động của thiệp cưới theo đường dẫn riêng.
 */
export async function GET(
  request: NextRequest,
  context: { params: Promise<{ slug: string }> },
) {
  const { slug } = await context.params;
  const templateOverride = request.nextUrl.searchParams.get('template');

  const result = await loadRenderedWedding(slug, templateOverride);

  if (!result.payload) {
    return NextResponse.json(
      { error: result.error ?? 'Không tìm thấy thiệp cưới.' },
      { status: 404 },
    );
  }

  return NextResponse.json({
    source: result.source,
    ...result.payload,
  });
}

/**
 * Khóa chỉnh sửa nội dung & hình ảnh thiệp từ phía khách hàng; chỉ Quản trị viên mới có quyền cập nhật.
 */
export async function PUT() {
  return NextResponse.json(
    {
      error:
        'Quyền chỉnh sửa thông tin và hình ảnh thiệp do Quản trị viên thực hiện. Vui lòng liên hệ Zalo để được hỗ trợ cập nhật.',
    },
    { status: 403 },
  );
}
