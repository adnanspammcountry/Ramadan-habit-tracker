import { Tracker } from "../hooks/useTracker";
import { FAST_LABELS } from "../db/types";
import { addDays, bn, fmtDate, todayKey } from "../lib/dates";
import { Card } from "./ui";
import { FastingButtons, ViewId } from "./TodayView";

export function FastingView({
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
	const { ramadanStart, ramadanLength } = t.settings;
	const today = todayKey();

	if (!ramadanStart) {
		return (
			<Card title="রোজার ক্যালেন্ডার">
				<p>ক্যালেন্ডার দেখতে আগে রমজানের শুরুর তারিখ নির্ধারণ করুন।</p>
				<button className="btn btn-primary" style={{ marginTop: 12 }} onClick={() => go("settings")}>সেটিংসে যান</button>
			</Card>
		);
	}

	const dates = Array.from({ length: ramadanLength }, (_, i) => addDays(ramadanStart, i));
	const count = (s: string) => dates.filter((d) => t.days[d]?.fasting === s).length;

	return (
		<div className="stack">
			<Card title="রোজার সারসংক্ষেপ">
				<div className="stats-grid">
					<div className="stat"><b>{bn(count("fasted"))}</b>রোজা রাখা হয়েছে</div>
					<div className="stat"><b>{bn(count("missed"))}</b>রাখা হয়নি</div>
					<div className="stat"><b>{bn(count("excused"))}</b>শরয়ী ওজর</div>
				</div>
				<p className="muted" style={{ marginTop: 10 }}>যেসব দিন রাখা হয়নি, সেগুলোর কাযা নিজের সুবিধামতো হিসাব রাখতে পারেন। আল্লাহ কবুল করুন।</p>
			</Card>

			<Card title="রমজানের ক্যালেন্ডার">
				<div className="cal">
					{dates.map((d, i) => {
						const s = t.days[d]?.fasting;
						return (
							<button
								key={d}
								className={`day ${s ?? ""} ${d === date ? "sel" : ""}`}
								disabled={d > today}
								onClick={() => setDate(d)}
								aria-label={`${fmtDate(d, { day: "numeric", month: "long" })}, রমজানের দিন ${bn(i + 1)}${s ? `, ${FAST_LABELS[s]}` : ""}`}
							>
								<b>{bn(i + 1)}</b>
								<span className="muted">{fmtDate(d, { day: "numeric", month: "short" })}</span>
							</button>
						);
					})}
				</div>
			</Card>

			<Card title={`${fmtDate(date, { day: "numeric", month: "long" })} — রোজার অবস্থা`}>
				<FastingButtons t={t} date={date} />
			</Card>
		</div>
	);
}
