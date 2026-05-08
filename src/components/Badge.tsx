import type { LogLevel } from '@/types/log.types';

interface Props {
  level: LogLevel;
}

export function LevelBadge({ level }: Props) {
  return <span className={`badge badge-${level.toLowerCase()}`}>{level}</span>;
}
