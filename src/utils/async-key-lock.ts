const keyedQueues = new Map<string, Promise<unknown>>();

/**
 * Tuần tự hóa các tác vụ cập nhật bất đồng bộ theo từng khóa định danh
 * để tránh hai yêu cầu đồng thời ghi đè lẫn nhau.
 */
export async function runWithKeyLock<T>(key: string, task: () => Promise<T>): Promise<T> {
  const previous = keyedQueues.get(key) ?? Promise.resolve();
  const current = previous.catch(() => undefined).then(task);
  const tracked = current.finally(() => {
    if (keyedQueues.get(key) === tracked) {
      keyedQueues.delete(key);
    }
  });
  keyedQueues.set(key, tracked);
  return current;
}
