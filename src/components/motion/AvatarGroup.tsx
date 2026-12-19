"use client";

/** Overlapping initials that spread apart on hover (or keyboard focus), each with a name tooltip. */
export function AvatarGroup({ people, label }: { people: readonly { name: string; role: string }[]; label: string }) {
  const initials = (n: string) => n.split(" ").filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase();
  return (
    <ul className="avatar-group" aria-label={label}>
      {people.map((p, i) => (
        <li key={p.name}>
          <span className={`avatar-group__item avatar-group__item--${i % 4}`} tabIndex={0} aria-label={`${p.name}, ${p.role}`}>
            {initials(p.name)}
            <span className="avatar-group__tip" aria-hidden="true"><b>{p.name}</b>{p.role}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}
