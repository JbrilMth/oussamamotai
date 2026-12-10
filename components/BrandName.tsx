/**
 * Renders mixed Latin + CJK names (e.g. "Oussama 莫泰") so Chinese glyphs
 * use Noto Sans SC with clean tracking alongside condensed Latin display type.
 */
export function BrandName({
  name,
  cjkClassName = "",
}: {
  name: string;
  cjkClassName?: string;
}) {
  const parts = name.split(/([\u4e00-\u9fff]+)/g).filter(Boolean);

  return (
    <>
      {parts.map((part, idx) =>
        /[\u4e00-\u9fff]/.test(part) ? (
          <span
            key={idx}
            lang="zh-Hans"
            className={`cjk-glyphs ${cjkClassName}`.trim()}
          >
            {part}
          </span>
        ) : (
          <span key={idx}>{part}</span>
        )
      )}
    </>
  );
}
