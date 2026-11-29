import { useState } from "react";
import { AE, BuiltinBass, KEYS, S, Samples, saveData } from "../engine/index.js";

/* 声音与节拍器：手写 JSX 重排 legacy renderHome() 里"练耳设置"折叠面板的 6 个字段
   （调 / 随机调 / 速度 / 贝斯音色 / 和弦音色 / 音量，app.js 的 settings-row + sourceOptions()/
   sourceSelect()），判断/保存逻辑原样照抄 app.js 的 change 事件处理（第 1037~1056 行），
   只是把拼 HTML 换成受控表单。这一页之前迁移时漏做了，首页本来就没有其它入口能改这些设置。 */

type Settings = {
  key: string;
  random: boolean;
  bpm: number;
  bassVoice: string;
  chordVoice: string;
  vol: number;
};

function sourceOptions(kind: "bass" | "chord"): [string, string][] {
  const opts: [string, string][] =
    kind === "bass"
      ? [
          ["smp-bass", "采样电贝斯（真实录音）"],
          ["ks-bass", "建模电贝斯"],
          ["synth-bass", "合成贝斯"],
        ]
      : [
          ["gtr", "电吉他"],
          ["ep", "键盘"],
        ];
  for (const n of Samples.groups(kind)) opts.push(["custom:" + n, "采样 · " + n]);
  return opts;
}

const BPM_OPTS: [string, string][] = [
  ["80", "慢"],
  ["100", "标准"],
  ["120", "快"],
];

export function SoundSettingsScreen({ onBack }: { onBack: () => void }) {
  const st = S.data.settings as Settings;
  const [key, setKey] = useState(st.key);
  const [random, setRandom] = useState(!!st.random);
  const [bpm, setBpm] = useState(st.bpm);
  const [bassVoice, setBassVoice] = useState(st.bassVoice || "smp-bass");
  const [chordVoice, setChordVoice] = useState(st.chordVoice || "gtr");
  const [vol, setVol] = useState(st.vol);

  function onBassVoice(v: string) {
    st.bassVoice = v;
    setBassVoice(v);
    if (v.startsWith("custom:")) Samples.preload(v.slice(7));
    if (v === "smp-bass") BuiltinBass.preloadAll();
    saveData();
  }
  function onChordVoice(v: string) {
    st.chordVoice = v;
    setChordVoice(v);
    if (v.startsWith("custom:")) Samples.preload(v.slice(7));
    saveData();
  }

  return (
    <section className="page-view legacy-embed">
      <button className="backbtn" onClick={onBack}>
        ← 返回
      </button>
      <div className="card" style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        <h3>声音与节拍器</h3>
        <label className="row" style={{ justifyContent: "space-between" }}>
          <span>调</span>
          <select
            value={key}
            disabled={random}
            onChange={(e) => {
              st.key = e.target.value;
              setKey(e.target.value);
              saveData();
            }}
          >
            {KEYS.map((k) => (
              <option key={k.name} value={k.name}>
                {k.name} 大调
              </option>
            ))}
          </select>
        </label>
        <label className="row" style={{ justifyContent: "space-between" }}>
          <span>每题随机调</span>
          <input
            type="checkbox"
            checked={random}
            onChange={(e) => {
              st.random = e.target.checked;
              setRandom(e.target.checked);
              saveData();
            }}
          />
        </label>
        <label className="row" style={{ justifyContent: "space-between" }}>
          <span>速度</span>
          <select
            value={String(bpm)}
            onChange={(e) => {
              const v = parseInt(e.target.value, 10);
              st.bpm = v;
              setBpm(v);
              saveData();
            }}
          >
            {BPM_OPTS.map(([v, l]) => (
              <option key={v} value={v}>
                {l} {v}
              </option>
            ))}
          </select>
        </label>
        <label className="row" style={{ justifyContent: "space-between" }}>
          <span>贝斯音色</span>
          <select value={bassVoice} onChange={(e) => onBassVoice(e.target.value)}>
            {sourceOptions("bass").map(([v, l]) => (
              <option key={v} value={v}>
                {l}
              </option>
            ))}
          </select>
        </label>
        <label className="row" style={{ justifyContent: "space-between" }}>
          <span>和弦音色</span>
          <select value={chordVoice} onChange={(e) => onChordVoice(e.target.value)}>
            {sourceOptions("chord").map(([v, l]) => (
              <option key={v} value={v}>
                {l}
              </option>
            ))}
          </select>
        </label>
        <label className="row" style={{ justifyContent: "space-between" }}>
          <span>音量</span>
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={vol}
            style={{ width: 140 }}
            onChange={(e) => {
              const v = parseFloat(e.target.value);
              st.vol = v;
              setVol(v);
              AE.setVol(v);
              saveData();
            }}
          />
        </label>
        <div className="note-box">这些设置影响答题时的默认播放速度、调、音色和音量；指板模式的调弦和调单独在"调弦与指板"里设置。</div>
      </div>
    </section>
  );
}
