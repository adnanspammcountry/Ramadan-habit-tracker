import { Tracker } from "../hooks/useTracker";
import { PRAYERS } from "../db/types";
import { activeHabits, dayProgress, zikrTotal } from "../lib/progress";
import { addDays, bn, bnPercent, fmtDate, todayKey } from "../lib/dates";
import { Card, ProgressBar } from "./ui";
import { ViewId } from "./TodayView";

const heat = (p: number) => (p <= 0 ? 0 : p < 35 ? 1 : p < 65 ? 2 : p < 100 ? 3 : 4);

export function StatsView({
	t,
	setDate,
	go,
}: {
	t: Tracker;
	setDate: (d: string) => void;
	go: (v: ViewId) => void;
}) {
	const { ramadanStart, ramadanLength, quranTotalPages } = t.settings;
	const today = todayKey();

	const allDates = ramadanStart
		? Array.from({ length: ramadanLength }, (_, i) => addDays(ramadanStart, i))
		: Object.keys(t.days).sort();
	const past = allDates.filter((d) => d <= today);

	const prog = (d: string) => dayProgress(t.days[d], d, t.habits, t.settings);

	const prayers = past.reduce(
		(s, d) => s + PRAYERS.filter((p) => t.days[d]?.salah[p]).length,
		0,
	);
	const fasted = past.filter((d) => t.days[d]?.fasting === "fasted").length;
	const excused = past.filter((d) => t.days[d]?.fasting === "excused").length;
	const zikr = past.reduce((s, d) => s + zikrTotal(t.days[d]), 0);
	const avg = past.length ? past.reduce((s, d) => s + prog(d).percent, 0) / past.length : 0;

	let habitDone = 0;
	let habitTotal = 0;
	for (const d of past) {
		for (const h of activeHabits(t.habits, d)) {
			habitTotal += 1;
			if (t.days[d]?.habits[h.id]) habitDone += 1;
		}
	}

	const quranTotal = Object.values(t.days).reduce((s, d) => s + d.quranPages, 0);
	const khatamPct = (quranTotal / quranTotalPages) * 100;
	const fastDenominator = ramadanStart ? ramadanLength - excused : past.length - excused;

	return (
		<div className="stack">
			<Card title="রমজানের সারসংক্ষেপ">
				<div className="stats-grid">
					<div className="stat"><b>{bn(prayers)}</b>নামাজ আদায়</div>
					<div className="stat"><b>{bn(quranTotal)}</b>পৃষ্ঠা কুরআন পড়া</div>
					<div className="stat"><b>{bn(fasted)}</b>রোজা রাখা</div>
					<div className="stat"><b>{bn(zikr)}</b>মোট জিকির</div>
					<div className="stat"><b>{habitTotal ? bnPercent((habitDone / habitTotal) * 100) : "—"}</b>অভ্যাস সম্পন্ন</div>
					<div className="stat"><b>{bnPercent(avg)}</b>গড় দৈনিক অগ্রগতি</div>
				</div>
			</Card>

			<div className="grid2">
				<Card title="কুরআন খতম">
					<ProgressBar percent={khatamPct % 100} label="খতমের অগ্রগতি" />
					<p className="muted" style={{ marginTop: 8 }}>
						{bn(quranTotal)} / {bn(quranTotalPages)} পৃষ্ঠা · খতম {bn(Math.floor(khatamPct / 100))} বার
					</p>
				</Card>
				<Card title="রোজার অগ্রগতি">
					<ProgressBar percent={fastDenominator > 0 ? (fasted / fastDenominator) * 100 : 0} label="রোজার অগ্রগতি" />
					<p className="muted" style={{ marginTop: 8 }}>
						{bn(fasted)} দিন রাখা হয়েছে{excused ? ` · ${bn(excused)} দিন ওজর` : ""}
					</p>
				</Card>
			</div>

			<Card title="দৈনিক অগ্রগতির চার্ট">
				{allDates.length === 0 ? (
					<p className="muted">তথ্য যোগ হলে এখানে চার্ট দেখা যাবে। রমজানের শুরুর তারিখ সেটিংসে নির্ধারণ করুন।</p>
				) : (
					<div className="bars" role="img" aria-label={`দৈনিক অগ্রগতির বার চার্ট, গড় ${bnPercent(avg)}`}>
						{allDates.map((d) => {
							const p = d <= today ? prog(d).percent : 0;
							return (
								<span
									key={d}
									className={d > today ? "empty" : ""}
									style={{ height: `${Math.max(p, 2)}%` }}
									title={`${fmtDate(d, { day: "numeric", month: "short" })}: ${bnPercent(p)}`}
								/>
							);
						})}
					</div>
				)}
			</Card>

			<Card title="ক্যালেন্ডারে আমলের ইতিহাস">
				{allDates.length === 0 ? (
					<p className="muted">এখনও কোনো রেকর্ড নেই।</p>
				) : (
					<div className="cal">
						{allDates.map((d, i) => {
							const p = d <= today ? prog(d).percent : 0;
							return (
								<button
									key={d}
									className={`day heat-${heat(p)}`}
									disabled={d > today}
									onClick={() => {
										setDate(d);
										go("today");
									}}
									aria-label={`${fmtDate(d, { day: "numeric", month: "long" })}, অগ্রগতি ${bnPercent(p)}`}
								>
									<b>{bn(i + 1)}</b>
									<span>{bnPercent(p)}</span>
								</button>
							);
						})}
					</div>
				)}
			</Card>
		</div>
	);
}
