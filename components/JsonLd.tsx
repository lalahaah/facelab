// 구조화 데이터(JSON-LD) <script>. 네이티브 script 태그가 맞다 (next/script 는 실행용).
// JSON.stringify 는 </script> 같은 문자열을 이스케이프하지 않으므로 '<' 를 유니코드로 치환한다 (Next 문서 권장).
export default function JsonLd({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }}
    />
  );
}
