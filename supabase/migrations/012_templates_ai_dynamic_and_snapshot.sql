-- Bước 12: Mở rộng bảng templates hỗ trợ mẫu ai_dynamic, gom trạng thái về cột status duy nhất,
-- và bổ sung cột template_config_snapshot cho bảng weddings để chống biến dạng thiệp khách cũ.

-- 1. Gỡ bỏ policy cũ (nếu còn tồn tại từ migration 005) có tham chiếu cột is_active trên templates
DROP POLICY IF EXISTS "Public can view active templates" ON public.templates;
DROP POLICY IF EXISTS "Public can read active templates" ON public.templates;

-- 2. Mở rộng cột mới trên bảng templates
ALTER TABLE public.templates
  ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'draft',
  ADD COLUMN IF NOT EXISTS render_mode TEXT NOT NULL DEFAULT 'static',
  ADD COLUMN IF NOT EXISTS schema_version INTEGER NOT NULL DEFAULT 1,
  ADD COLUMN IF NOT EXISTS config JSONB NOT NULL DEFAULT '{}'::jsonb,
  ADD COLUMN IF NOT EXISTS background_path TEXT NULL;

-- 3. Chuyển đổi dữ liệu từ cột is_active cũ sang cột status mới trước khi xóa is_active
DO $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM information_schema.columns
    WHERE table_schema = 'public'
      AND table_name = 'templates'
      AND column_name = 'is_active'
  ) THEN
    UPDATE public.templates
    SET status = CASE WHEN is_active THEN 'published' ELSE 'archived' END;
  END IF;
END $$;

-- 4. Xóa chỉ mục cũ và cột is_active cũ, tạo chỉ mục mới theo cột status
DROP INDEX IF EXISTS public.idx_templates_active_sort;
ALTER TABLE public.templates DROP COLUMN IF EXISTS is_active;

CREATE INDEX IF NOT EXISTS idx_templates_status_sort
  ON public.templates (status, sort_order ASC, created_at DESC);

-- 5. Gắn các ràng buộc toàn vẹn dữ liệu cho bảng templates
ALTER TABLE public.templates DROP CONSTRAINT IF EXISTS chk_templates_status;
ALTER TABLE public.templates
  ADD CONSTRAINT chk_templates_status
  CHECK (status IN ('draft', 'published', 'archived'));

ALTER TABLE public.templates DROP CONSTRAINT IF EXISTS chk_templates_render_mode;
ALTER TABLE public.templates
  ADD CONSTRAINT chk_templates_render_mode
  CHECK (render_mode IN ('static', 'ai_dynamic'));

ALTER TABLE public.templates DROP CONSTRAINT IF EXISTS chk_templates_ai_dynamic_published_config;
ALTER TABLE public.templates
  ADD CONSTRAINT chk_templates_ai_dynamic_published_config
  CHECK (
    render_mode <> 'ai_dynamic'
    OR status <> 'published'
    OR (jsonb_typeof(config) = 'object' AND config <> '{}'::jsonb)
  );

-- 6. Bổ sung cột chụp cứng cấu hình mẫu tại thời điểm tạo thiệp trên bảng weddings
ALTER TABLE public.weddings
  ADD COLUMN IF NOT EXISTS template_config_snapshot JSONB NULL;

COMMENT ON COLUMN public.templates.status IS
  'Trạng thái vòng đời mẫu thiệp: draft (nháp), published (đang mở bán), archived (lưu trữ/ngừng bán mới)';
COMMENT ON COLUMN public.templates.render_mode IS
  'Chế độ hiển thị mẫu: static (mẫu dựng sẵn) hoặc ai_dynamic (mẫu cấu hình động)';
COMMENT ON COLUMN public.templates.schema_version IS
  'Phiên bản cấu trúc dữ liệu config của mẫu thiệp';
COMMENT ON COLUMN public.templates.config IS
  'Cấu hình bố cục và nhóm đường dẫn tương đối các lớp nền (nếu nhiều lớp) của mẫu';
COMMENT ON COLUMN public.templates.background_path IS
  'Đường dẫn tương đối của nền chính trong bucket Supabase Storage';
COMMENT ON COLUMN public.weddings.template_config_snapshot IS
  'Bản chụp cứng cấu hình mẫu tại thời điểm tạo thiệp (NULL đối với mẫu static)';
