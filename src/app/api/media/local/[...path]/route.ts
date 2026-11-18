import fs from 'node:fs/promises';
import path from 'node:path';
import { NextResponse, type NextRequest } from 'next/server';

export const runtime = 'nodejs';

const MIME_BY_EXT: Record<string, string> = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.heic': 'image/heic',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.m4a': 'audio/mp4',
  '.ogg': 'audio/ogg',
};

/**
 * Phục vụ tệp ảnh hoặc nhạc nền lưu tạm trên máy cá nhân khi chạy thử chưa cấu hình Supabase Storage,
 * đảm bảo ảnh mới tải lên hiển thị được ngay cả trong chế độ bản dựng sẵn.
 */
export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ path: string[] }> },
) {
  const { path: segments } = await context.params;
  if (!Array.isArray(segments) || segments.length === 0) {
    return new NextResponse('Không tìm thấy tệp.', { status: 404 });
  }

  // Ngăn chặn truy cập ra ngoài thư mục uploads cục bộ
  for (const seg of segments) {
    if (!seg || seg === '.' || seg === '..' || seg.includes('/') || seg.includes('\\')) {
      return new NextResponse('Đường dẫn tệp không hợp lệ.', { status: 400 });
    }
  }

  const uploadsRoot = path.resolve(process.cwd(), 'public', 'uploads');
  const resolvedPath = path.resolve(uploadsRoot, ...segments);
  if (!resolvedPath.startsWith(`${uploadsRoot}${path.sep}`)) {
    return new NextResponse('Không được phép truy cập tệp này.', { status: 403 });
  }

  try {
    const fileBuffer = await fs.readFile(resolvedPath);
    const ext = path.extname(resolvedPath).toLowerCase();
    const contentType = MIME_BY_EXT[ext] ?? 'application/octet-stream';

    return new NextResponse(fileBuffer, {
      status: 200,
      headers: {
        'Content-Type': contentType,
        'Cache-Control': 'public, max-age=31536000, immutable',
      },
    });
  } catch {
    return new NextResponse('Không tìm thấy tệp.', { status: 404 });
  }
}
