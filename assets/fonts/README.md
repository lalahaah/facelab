# assets/fonts

`/api/og`(공유 링크 미리보기 이미지)가 서버에서 읽는 폰트. `public/`에 두지 않으므로 브라우저로 배포되지 않는다.

| 파일 | 원본 | 라이선스 |
|---|---|---|
| IBMPlexSansKR-Medium.subset.ttf / IBMPlexSansKR-Bold.subset.ttf | IBM Plex Sans KR (Google Fonts v11) | SIL OFL 1.1 |
| Sora-ExtraBold.subset.ttf | Sora (Google Fonts v17) | SIL OFL 1.1 |

- 서브셋 범위: ASCII + Latin-1 + 한글 완성형 2,350자(KS X 1001) + 레포 문구뱅크/설정에 쓰인 한글 전부.
- 이 범위 밖 글자(예: 한자, 희귀 음절)는 폰트에 없어 깨질 수 있다. 새 문구를 추가했는데 OG 이미지에서 글자가 빠지면 서브셋을 다시 만들 것
  (`pyftsubset <원본>.ttf --text-file=<글자목록> --unicodes="U+0020-007E,U+00A0-00FF" --layout-features=kern --no-hinting`).
- 원본 라이선스: https://scripts.sil.org/OFL
