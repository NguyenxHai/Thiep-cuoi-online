/**
 * So sánh hai chuỗi theo thời gian hằng (không phụ thuộc thư viện chỉ chạy trên máy chủ)
 * để dùng an toàn trong các repository có thể được tham chiếu gián tiếp ở nhiều môi trường.
 */
export function timingSafeCompareStrings(a: string, b: string): boolean {
  const encoder = new TextEncoder();
  const bytesA = encoder.encode(a);
  const bytesB = encoder.encode(b);
  const maxLen = Math.max(bytesA.length, bytesB.length);
  let diff = bytesA.length ^ bytesB.length;
  for (let i = 0; i < maxLen; i += 1) {
    diff |= (bytesA[i] ?? 0) ^ (bytesB[i] ?? 0);
  }
  return diff === 0;
}
