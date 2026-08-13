import { getAvatarColor, getInitials } from '@/lib/utils';
import clsx from 'clsx';

export function Avatar({
  name,
  size = 24,
  className,
}: {
  name?: string;
  size?: number;
  className?: string;
}) {
  return (
    <span
      className={clsx(
        'flex shrink-0 items-center justify-center rounded-full font-medium text-white ring-2 ring-surface',
        className,
      )}
      style={{
        width: size,
        height: size,
        fontSize: size * 0.4,
        backgroundColor: getAvatarColor(name),
      }}
      title={name}
    >
      {getInitials(name)}
    </span>
  );
}

export function AvatarStack({
  names,
  size = 22,
  max = 3,
}: {
  names: string[];
  size?: number;
  max?: number;
}) {
  const visible = names.slice(0, max);
  const overflow = names.length - visible.length;
  return (
    <div className="flex items-center -space-x-1.5">
      {visible.map((name, i) => (
        <Avatar key={`${name}-${i}`} name={name} size={size} />
      ))}
      {overflow > 0 && (
        <span
          className="flex items-center justify-center rounded-full bg-surface-muted font-medium text-text-secondary ring-2 ring-surface"
          style={{ width: size, height: size, fontSize: size * 0.38 }}
        >
          +{overflow}
        </span>
      )}
    </div>
  );
}
