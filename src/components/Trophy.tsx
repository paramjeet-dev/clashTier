/** A trophy count followed by the trophy icon. */
export function Trophy({ n }: { n: number | null | undefined }) {
  if (n === null || n === undefined) return <>–</>;
  return (
    <span className="whitespace-nowrap">{n}{/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="https://assets.clashk.ing/icons/Icon_HV_Trophy.png" alt=" trophies" className="ml-1 inline-block h-[0.85em] w-[0.85em] object-contain align-[-0.05em]" />
    </span>
  );
}
