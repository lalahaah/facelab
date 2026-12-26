/** 사진에서 얼굴을 찾지 못함. 안내 문구는 언어 사전에서 고른다. */
export class FaceNotFoundError extends Error {
  constructor() {
    super('face not found');
    this.name = 'FaceNotFoundError';
  }
}
