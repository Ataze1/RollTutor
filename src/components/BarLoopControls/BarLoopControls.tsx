import styles from './BarLoopControls.module.css';

export type BarLoopControlsProps = {
  from: number; to: number; totalBars: number;
  threshold: number; requiredRuns: number;
  runs: number; lastAccuracy: number; unlockedUpToBar: number;
  onChange: (next: Partial<{ from: number; to: number; threshold: number; requiredRuns: number }>) => void;
};

export function BarLoopControls(p: BarLoopControlsProps) {
  return (
    <div className={styles.bar}>
      <label>起 <input type="number" min={1} max={p.totalBars} value={p.from} onChange={(e) => p.onChange({ from: Number(e.target.value) })} /></label>
      <label>止 <input type="number" min={p.from} max={p.totalBars} value={p.to} onChange={(e) => p.onChange({ to: Number(e.target.value) })} /></label>
      <label>阈值 <input type="number" step={0.05} min={0.5} max={1} value={p.threshold} onChange={(e) => p.onChange({ threshold: Number(e.target.value) })} /></label>
      <label>连续 <input type="number" min={1} max={10} value={p.requiredRuns} onChange={(e) => p.onChange({ requiredRuns: Number(e.target.value) })} /></label>
      <span>本轮准确率：{(p.lastAccuracy * 100).toFixed(0)}%</span>
      <span>连续达成：{p.runs}/{p.requiredRuns}</span>
      <span>已解锁到第 {p.unlockedUpToBar} 小节</span>
    </div>
  );
}
