/** 작업이 제한 시간 안에 끝나지 않으면 TimeoutError로 실패시킨다 (작업 자체는 중단되지 않는다). */
export function withTimeout<T>(task: Promise<T>, ms: number): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      const error = new Error(`timed out after ${ms}ms`);
      error.name = 'TimeoutError';
      reject(error);
    }, ms);
    task.then(resolve, reject).finally(() => clearTimeout(timer));
  });
}
