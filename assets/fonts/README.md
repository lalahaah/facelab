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

## 일본어 (IBMPlexSansJP-Medium.subset.ttf / IBMPlexSansJP-Bold.subset.ttf)

- 원본: IBM Plex Sans JP (https://github.com/google/fonts/tree/main/ofl/ibmplexsansjp), SIL OFL 1.1
- 서브셋 범위: ASCII + Latin-1 + 가나·일본 문장부호(U+3000-30FF) + 전각(U+FF00-FFEF) + `messages/ja.ts`의 모든 글자.
- `messages/ja.ts`에 새 한자를 넣으면 다시 만든다 (`pnpm test`가 빠진 글자를 알려준다). 굵기마다:

```bash
python3 -c "print(open('messages/ja.ts',encoding='utf-8').read())" > /tmp/ja-chars.txt
```

```bash
pyftsubset IBMPlexSansJP-Bold.ttf --text-file=/tmp/ja-chars.txt --unicodes="U+0020-007E,U+00A0-00FF,U+3000-30FF,U+FF00-FFEF" --layout-features=kern --no-hinting --output-file=assets/fonts/IBMPlexSansJP-Bold.subset.ttf
```
