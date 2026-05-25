import type { Credibility } from '../types/travel';
import { CREDIBILITY_LABELS } from '../constants/options';

interface Props {
  credibility: Credibility;
}

export default function CredibilityBadge({ credibility }: Props) {
  const config = CREDIBILITY_LABELS[credibility];
  if (!config) return null;

  return (
    <span
      className={`ml-1.5 inline-flex items-center rounded-full border px-1.5 py-0.5 text-[10px] font-medium leading-none ${config.className}`}
    >
      {config.label}
    </span>
  );
}
