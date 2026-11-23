import { Tracker } from "../hooks/useTracker";
import { FAST_LABELS, FastStatus, PRAYERS, PRAYER_LABELS } from "../db/types";
import { activeHabits, dayProgress, encouragement } from "../lib/progress";
import { addDays, bn, bnPercent, fmtDate, todayKey } from "../lib/dates";
import { Card, NumberField, ProgressBar } from "./ui";

export type ViewId = "today" | "fasting" | "zikr" | "habits" | "stats" | "settings";

export function FastingButtons({ t, date }: { t: Tracker; date: string }) {
	const current = t.days[date]?.fasting;
	return (
		<div className="row" role="group" aria-label="রোজার অবস্থা">
			{(Object.keys(FAST_LABELS) as FastStatus[]).map((s) => (
				<button
					key={s}
					className="chip"
					aria-pressed={current === s}
					onClick={() => t.setFasting(date, current === s ? undefined : s)}
				>
					{FAST_LABELS[s]}
				</button>
			))}
		</div>
	);
}

export function TodayView({
	t,
	date,
	setDate,
	go,
}: {
	t: Tracker;
	date: string;
	setDate: (d: string) => void;
	go: (v: ViewId) => void;
}) {
	const today = todayKey();
	const rec = t.days[date];
	const prog = dayProgress(rec, date, t.habits, t.settings);
	const habits = activeHabits(t.habits, date);
	const { quranGoalPages, quranTotalPages } = t.settings;
	const totalPages = Object.values(t.days).reduce((s, d) => s + d.quranPages, 0);
	const khatams = Math.floor(totalPages / quranTotalPages);
	const inCurrent = totalPages % quranTotalPages;

	return (
		<div className="stack">
			{!t.settings.ramadanStart && (
				<Card>
					<div className="row" style={{ justifyContent: "space-between" }}>
						<p>রমজানের শুরুর তারিখ নির্ধারণ করলে রমজানের দিন ও রোজার ক্যালেন্ডার দেখা যাবে।</p>
						<button className="btn btn-sm btn-primary" onClick={() => go("settings")}>তারিখ নির্ধারণ</button>
					</div>
				</Card>
			)}

			<Card>
				<div className="row" style={{ justifyContent: "space-between" }}>
					<button className="btn btn-sm" onClick={() => setDate(addDays(date, -1))} aria-label="আগের দিন">← আগের দিন</button>
					<div style={{ textAlign: "center" }}>
						<b>{fmtDate(date, { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</b>
						{date !== today && (
							<div><button className="btn btn-sm" onClick={() => setDate(today)}>আজকে ফিরুন</button></div>
						)}
					</div>
					<button className="btn btn-sm" disabled={date >= today} onClick={() => setDate(addDays(date, 1))} aria-label="পরের দিন">পরের দিন →</button>
				</div>
			</Card>

			<Card title={date === today ? "আজকের অগ্রগতি" : "এই দিনের অগ্রগতি"}>
				<div className="row" style={{ justifyContent: "space-between", marginBottom: 10 }}>
					<span className="pct">{bnPercent(prog.percent)}</span>
					<span className="muted">{bn(prog.done)} / {bn(prog.total)} সম্পন্ন</span>
				</div>
				<ProgressBar percent={prog.percent} label="দৈনিক অগ্রগতি" />
				<p className="muted" style={{ marginTop: 10 }}>{encouragement(prog.percent)}</p>
			</Card>

			<div className="grid2">
				<Card title="পাঁচ ওয়াক্ত নামাজ">
					<div className="stack" style={{ gap: 8 }}>
						{PRAYERS.map((p) => (
							<label key={p} className={`check ${rec?.salah[p] ? "on" : ""}`}>
								<input type="checkbox" checked={!!rec?.salah[p]} onChange={() => t.toggleSalah(date, p)} />
								{PRAYER_LABELS[p]}
							</label>
						))}
					</div>
				</Card>

				<div className="stack">
					<Card title="রোজা">
						<FastingButtons t={t} date={date} />
						<p className="muted" style={{ marginTop: 10 }}>
							ওজরের কারণে রোজা না রাখলে "শরয়ী ওজর" বেছে নিন; এটি অগ্রগতিতে গণনা হবে না।
						</p>
					</Card>

					<Card title="কুরআন তিলাওয়াত">
						<div className="row" style={{ alignItems: "end" }}>
							<div style={{ flex: 1, minWidth: 130 }}>
								<NumberField label="আজ পড়া পৃষ্ঠা" value={rec?.quranPages ?? 0} max={604} onChange={(n) => t.setQuranPages(date, n)} />
							</div>
							<button className="btn" onClick={() => t.setQuranPages(date, (rec?.quranPages ?? 0) + 1)}>+১</button>
							<button className="btn" onClick={() => t.setQuranPages(date, (rec?.quranPages ?? 0) + 5)}>+৫</button>
						</div>
						<div style={{ marginTop: 12 }}>
							<NumberField label="দৈনিক লক্ষ্য (পৃষ্ঠা)" value={quranGoalPages} max={604} onChange={(n) => t.saveSettings({ quranGoalPages: n })} />
						</div>
						<div style={{ marginTop: 14 }}>
							<ProgressBar percent={(inCurrent / quranTotalPages) * 100} label="খতমের অগ্রগতি" />
							<p className="muted" style={{ marginTop: 6 }}>
								মোট পড়া {bn(totalPages)} পৃষ্ঠা · খতম {bn(khatams)} বার · চলতি খতমে বাকি {bn(quranTotalPages - inCurrent)} পৃষ্ঠা
							</p>
						</div>
					</Card>
				</div>
			</div>

			<Card
				title="আমার অভ্যাস"
				action={<button className="btn btn-sm" onClick={() => go("habits")}>ব্যবস্থাপনা</button>}
			>
				{habits.length === 0 ? (
					<p className="muted">এখনও কোনো অভ্যাস যোগ করা হয়নি। "ব্যবস্থাপনা" থেকে নিজের অভ্যাস যোগ করুন।</p>
				) : (
					<div className="stack" style={{ gap: 8 }}>
						{habits.map((h) => (
							<label key={h.id} className={`check ${rec?.habits[h.id] ? "on" : ""}`}>
								<input type="checkbox" checked={!!rec?.habits[h.id]} onChange={() => t.toggleHabit(date, h.id)} />
								{h.name}
							</label>
						))}
					</div>
				)}
			</Card>
		</div>
	);
}
