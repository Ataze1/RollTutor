import styles from './MiniKeyboard.module.css';

export type MiniKeyboardProps = {
  activePitches?: Set<number>;
  highlightedPitches?: Set<number>;
  onPress?: (pitch: number) => void;
  minPitch?: number;
  maxPitch?: number;
};

const isBlack = (p: number) => {
  const n = p % 12;
  return n === 1 || n === 3 || n === 6 || n === 8 || n === 10;
};

export function MiniKeyboard({
  activePitches,
  highlightedPitches,
  onPress,
  minPitch = 21,
  maxPitch = 108
}: MiniKeyboardProps) {
  const keys = [];
  for (let p = minPitch; p <= maxPitch; p++) {
    const black = isBlack(p);
    const active = activePitches?.has(p);
    const hl = highlightedPitches?.has(p);
    keys.push(
      <div
        key={p}
        data-key={p}
        className={[
          styles.key,
          black ? styles.black : styles.white,
          active ? styles.active : '',
          hl ? styles.highlight : ''
        ].filter(Boolean).join(' ')}
        onClick={() => onPress?.(p)}
      />
    );
  }
  return <div className={styles.keyboard}>{keys}</div>;
}
