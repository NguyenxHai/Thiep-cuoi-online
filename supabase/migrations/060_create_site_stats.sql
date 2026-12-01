-- Bước 60: Bảng lưu trữ thống kê lượt truy cập website công khai (bảo vệ chỉ service_role được ghi)

CREATE TABLE IF NOT EXISTS public.site_stats (
  id TEXT PRIMARY KEY,
  visit_count BIGINT NOT NULL DEFAULT 2418 CHECK (visit_count >= 0),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

INSERT INTO public.site_stats (id, visit_count)
VALUES ('homepage', 2418)
ON CONFLICT (id) DO NOTHING;

ALTER TABLE public.site_stats ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Service role full access on site_stats" ON public.site_stats;
CREATE POLICY "Service role full access on site_stats"
  ON public.site_stats
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);
