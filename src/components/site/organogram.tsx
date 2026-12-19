import { levelOfRole, type Leader } from "@/data/history";

/**
 * Leadership organogram: each stored tier is one row, from the President at the
 * apex down to the committee at the base. Connector lines are plain hairlines so
 * the chart stays crisp at any width; below `lg` it collapses to an indented
 * tree. The same component renders seats the Secretariat adds in the portal.
 */

function Node({ leader, accent = false }: { leader: Leader; accent?: boolean }) {
  const pending = !leader.name;
  return (
    <div
      className={`w-full max-w-[300px] overflow-hidden text-center shadow-[0_2px_10px_rgba(0,0,0,0.08)] ring-1 ring-black/5 ${
        accent ? "bg-brand" : "bg-white"
      }`}
    >
      {leader.photoUrl ? (
        <div className={`w-full ${accent ? "bg-brand-dark/20" : "bg-brand-tint"}`}>
          <img
            src={leader.photoUrl}
            alt={leader.name ?? leader.role}
            loading="lazy"
            className="aspect-[4/3] w-full object-cover"
          />
        </div>
      ) : null}
      <div className="px-4 py-4">
        <p
          className={`text-[12px] font-bold uppercase tracking-[0.12em] ${
            accent ? "text-white/85" : "text-brand"
          }`}
        >
          {leader.role}
        </p>
        <p
          className={`mt-1.5 text-[17px] font-bold leading-snug ${
            accent ? "text-white" : pending ? "italic text-muted" : "text-ink"
          }`}
        >
          {leader.name ?? "To be confirmed"}
        </p>
        {leader.institution ? (
          <p className={`mt-1 text-[13px] leading-snug ${accent ? "text-white/75" : "text-muted"}`}>
            {leader.institution}
          </p>
        ) : null}
      </div>
    </div>
  );
}

function Stub({ className = "" }: { className?: string }) {
  return <span aria-hidden className={`h-8 w-px bg-brand/30 ${className}`} />;
}

/** A row of nodes hanging off a shared horizontal bus. */
function Tier({ children }: { children: React.ReactNode[] }) {
  const inset = `${100 / (children.length * 2)}%`;
  return (
    <div className="relative pt-8">
      <span aria-hidden className="absolute top-0 h-px bg-brand/30" style={{ left: inset, right: inset }} />
      <div
        className="grid gap-5"
        style={{ gridTemplateColumns: `repeat(${children.length}, minmax(0, 1fr))` }}
      >
        {children.map((child, index) => (
          <div key={index} className="relative flex justify-center">
            <span aria-hidden className="absolute -top-8 left-1/2 h-8 w-px bg-brand/30" />
            {child}
          </div>
        ))}
      </div>
    </div>
  );
}

type TierGroup = { level: number; leaders: Leader[] };

function groupByLevel(leaders: Leader[]): TierGroup[] {
  const groups = new Map<number, Leader[]>();

  for (const leader of leaders) {
    const level = leader.level ?? levelOfRole(leader.role);
    const group = groups.get(level);
    if (group) group.push(leader);
    else groups.set(level, [leader]);
  }

  return [...groups.entries()]
    .sort(([a], [b]) => a - b)
    .map(([level, members]) => ({ level, leaders: members }));
}

export function Organogram({ leaders, label }: { leaders: Leader[]; label: string }) {
  const tiers = groupByLevel(leaders);

  return (
    <figure className="mt-10">
      <figcaption className="sr-only">
        Organogram of the EAZ National Executive Committee, {label}
      </figcaption>

      {/* Desktop tree */}
      <div className="hidden lg:block">
        {tiers.map((tier, index) => {
          const single = tier.leaders.length === 1;
          const accent = tier.level === 0;

          return (
            <div key={tier.level}>
              {index > 0 ? (
                <div className="flex justify-center">
                  <Stub />
                </div>
              ) : null}
              {single ? (
                <div className="flex justify-center">
                  <Node leader={tier.leaders[0]} accent={accent} />
                </div>
              ) : (
                <Tier>
                  {tier.leaders.map((leader, memberIndex) => (
                    <Node
                      key={`${leader.role}-${memberIndex}`}
                      leader={leader}
                      accent={accent}
                    />
                  ))}
                </Tier>
              )}
            </div>
          );
        })}
      </div>

      {/* Mobile / tablet: indented tree */}
      <div className="lg:hidden">
        {tiers.map((tier, index) => (
          <div
            key={tier.level}
            className={
              index === 0
                ? "space-y-4"
                : "ml-4 space-y-4 border-l-2 border-brand/20 pl-5 pt-5"
            }
          >
            {tier.leaders.map((leader, memberIndex) => (
              <Node
                key={`${leader.role}-${memberIndex}`}
                leader={leader}
                accent={tier.level === 0}
              />
            ))}
          </div>
        ))}
      </div>
    </figure>
  );
}
