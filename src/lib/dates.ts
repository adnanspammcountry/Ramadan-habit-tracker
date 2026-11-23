const pad = (n: number) => String(n).padStart(2, "0");

export const toKey = (d: Date) =>
	`${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

export const todayKey = () => toKey(new Date());

export const fromKey = (k: string) => {
	const [y, m, d] = k.split("-").map(Number);
	return new Date(y, m - 1, d);
};

export const addDays = (k: string, n: number) => {
	const d = fromKey(k);
	d.setDate(d.getDate() + n);
	return toKey(d);
};

export const diffDays = (a: string, b: string) =>
	Math.round((fromKey(b).getTime() - fromKey(a).getTime()) / 86400000);

export const bn = (n: number) => n.toLocaleString("bn-BD");

export const bnPercent = (n: number) => `${bn(Math.round(n))}%`;

export const fmtDate = (k: string, opts: Intl.DateTimeFormatOptions) =>
	fromKey(k).toLocaleDateString("bn-BD", opts);

export const toAsciiDigits = (s: string) =>
	s.replace(/[০-৯]/g, (c) => String("০১২৩৪৫৬৭৮৯".indexOf(c)));
