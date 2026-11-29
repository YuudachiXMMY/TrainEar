import { fretSettingsHtml } from "../engine/index.js";

/* 调弦与指板：整段复用 fret.js 已经迁移好的 fretSettingsHtml()（弦数/调弦/调/点击发声，
   自定义调弦时还有逐弦选择）。这段 HTML 里的 [data-fset] 控件由 fret.js 自己在模块加载时
   挂的全局 change 监听处理（写 S.data.settings 并调用 render()），不用在这里再写一遍转发
   逻辑——这正是"换皮不换逻辑"：指板弦数/调弦这部分坐标计算和校验原本就比较复杂（见 fret.js
   的 validTuning/FRET_PRESETS），没必要重新用 JSX 画一遍。这几个设置本来是嵌在某个指板模式
   的练习页里的，这里用 modeKey="fret"（而不是 "board"）渲染，这样"调"这个下拉也会显示——
   三个指板模式（board/fret/motif）共享同一份 S.data.settings，在哪个模式下改都一样生效。 */
export function FretSettingsScreen({ onBack }: { onBack: () => void }) {
  const html = fretSettingsHtml("fret");
  return (
    <section className="page-view legacy-embed">
      <button className="backbtn" onClick={onBack}>
        ← 返回
      </button>
      <h3 style={{ margin: "0 0 10px" }}>调弦与指板</h3>
      <div dangerouslySetInnerHTML={{ __html: html }} />
      <div className="note-box" style={{ marginTop: 12 }}>
        这些设置对"音名地形""级数定位""模进训练"三个指板模式都生效。
      </div>
    </section>
  );
}
