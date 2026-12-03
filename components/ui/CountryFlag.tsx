const countryNames = new Intl.DisplayNames(["en"], { type: "region" });

export default function CountryFlag({ code }: { code: string | null | undefined }) {
  if (!code) return <span className="text-subtle-foreground">—</span>;
  const country = countryNames.of(code.toUpperCase()) ?? code;
  return (
    <span className="inline-flex items-center gap-2 whitespace-nowrap">
      <img
        src={`https://flagcdn.com/${code.toLowerCase()}.svg`}
        alt=""
        width={20}
        height={15}
        loading="lazy"
        className="h-[15px] w-5 shrink-0 rounded-[2px] object-cover ring-1 ring-black/10"
      />
      <span>{country}</span>
    </span>
  );
}
