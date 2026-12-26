/**
 * 화면 흐름과 무관한 작업(결과 통계 저장 등)을 기다리지 않고 실행한다.
 * Firestore의 addDoc은 서버 응답이 와야 끝나서, await 하면 차단·오프라인 환경에서 화면이 멈춘다.
 */
export function inBackground(failureMessage: string, task: () => Promise<unknown>): void {
  const report = (error: unknown) => console.error(failureMessage, error);
  try {
    task().catch(report);
  } catch (error) {
    report(error);
  }
}
