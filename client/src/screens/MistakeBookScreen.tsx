import { Icon } from "../icons";
import { getMistakeGroups } from "../appData";

export function MistakeBookScreen({ onBack }: { onBack: () => void }) {
  const groups = getMistakeGroups();

  return (
    <section className="page-view legacy-embed">
      <button className="backbtn" onClick={onBack}>
        ← 返回
      </button>

      {!groups.length && (
        <div className="note-box">还没有错题记录。开始练习后，这里会自动统计你最容易听混/认混的地方。</div>
      )}

      {groups.map((g) => (
        <div className="card" style={{ marginBottom: 12 }} key={g.modeKey}>
          <div className="row" style={{ alignItems: "center", gap: 10 }}>
            <span className="stage-icon" style={{ color: g.color, background: `${g.color}18` }}>
              <Icon name={g.icon} />
            </span>
            <h3 style={{ margin: 0 }}>{g.title}</h3>
            <span className="grow" />
            <span className="muted small">共 {g.total} 次</span>
          </div>
          {g.items.slice(0, 5).map((it) => (
            <div className="row" style={{ marginTop: 8, paddingLeft: 4 }} key={it.label}>
              <span className="grow">{it.label}</span>
              <span className="muted small">× {it.count}</span>
            </div>
          ))}
        </div>
      ))}
    </section>
  );
}
