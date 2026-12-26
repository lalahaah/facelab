import { bloodFromHash, type BloodKey, type Tier } from '@/lib/results/keys';
import { getImageHashes } from './hash';

export interface BloodTypePrediction {
  key: BloodKey;
  accuracy: number;
  cardNumber: string;
  rarityTier: Tier;
  statValues: [number, number, number];
}

export function predictBloodType(imageElement: HTMLImageElement): BloodTypePrediction {
  const hashes = getImageHashes(imageElement);
  // 캔버스를 쓸 수 없는 환경의 기본값
  if (!hashes) return { key: 'a', accuracy: 80, cardNumber: '0000', rarityTier: 'common', statValues: [85, 90, 75] };

  const { hash1, hash2, cardNumber } = hashes;
  return { ...bloodFromHash(hash1, hash2), cardNumber };
}
