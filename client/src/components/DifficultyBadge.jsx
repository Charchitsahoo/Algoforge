const LABELS = { easy: 'Easy', medium: 'Medium', hard: 'Hard' };

export default function DifficultyBadge({ level }) {
  return <span className={`badge badge-${level}`}>{LABELS[level] || level}</span>;
}
