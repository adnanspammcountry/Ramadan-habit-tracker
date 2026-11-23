import { useState } from "react";
import { Tracker } from "../hooks/useTracker";
import { ZIKR_IDS, ZikrId } from "../db/types";
import { zikrTotal } from "../lib/progress";
import { addDays, bn, fmtDate, todayKey } from "../lib/dates";
import { Card, NumberField, ProgressBar } from "./ui";

export function ZikrView({ t, date }: { t: Tracker; date: string }) {
	const [id, setId] = useState<ZikrId>("subhanallah");
	const names: Record<ZikrId, string> = {
		subhanallah: "সুবহানাল্লাহ",
		alhamdulillah: "আলহামদুলিল্লাহ",
		allahuakbar: "আল্লাহু আকবার",
		custom: t.settings.customZikrName || "নিজের জিকির",
	};
	const rec = t.days[date];
	const count = rec?.zikr[id] ?? 0;
	const total = zikrTotal(rec);
	const target = t.settings.zikrTarget;
	const base = todayKey();
	const history = Array.from({ length: 7 }, (_, i) => addDays(base, -i));

	const tap = () => {
		t.bumpZikr(date, id, 1);
		if ("vibrate" in navigator) navigator.vibrate(15);
	};

	return (
		<div className="stack">
			<Card title="ডিজিটাল তাসবিহ">
				<div className="row" role="group" aria-label="জিকির বেছে নিন">
					{ZIKR_IDS.map((z) => (
						<button key={z} className="chip" aria-pressed={id === z} onClick={() => setId(z)}>
							{names[z]}
						</button>
					))}
				</div>
				{id === "custom" && (
					<label className="field" style={{ marginTop: 12 }}>
						জিকিরের নাম
						<input className="input" value={t.settings.customZikrName} maxLength={40} onChange={(e) => t.saveSettings({ customZikrName: e.target.value })} />
					</label>
				)}
				<p className="muted" style={{ textAlign: "center", marginTop: 12 }}>
					{fmtDate(date, { day: "numeric", month: "long" })} · {names[id]}
				</p>
				<button className="tasbih" onClick={tap} aria-label={`${names[id]} গণনা বাড়ান, বর্তমান ${bn(count)}`}>
					{bn(count)}
				</button>
				<div className="row" style={{ justifyContent: "center" }}>
					<button className="btn btn-sm" disabled={count === 0} onClick={() => t.bumpZikr(date, id, -1)}>−১ ফেরত</button>
					<button
						className="btn btn-sm btn-danger"
						disabled={count === 0}
						onClick={() => window.confirm(`"${names[id]}" এর আজকের গণনা শূন্য করবেন?`) && t.resetZikr(date, id)}
					>
						রিসেট
					</button>
				</div>
				<div style={{ marginTop: 14 }}>
					<ProgressBar percent={target > 0 ? (total / target) * 100 : 0} label="জিকিরের দৈনিক লক্ষ্য" />
					<p className="muted" style={{ marginTop: 6 }}>
						মোট {bn(total)}{target > 0 ? ` / লক্ষ্য ${bn(target)}` : ""}
					</p>
				</div>
				<div style={{ marginTop: 12 }}>
					<NumberField label="দৈনিক লক্ষ্য (সব জিকির মিলিয়ে, ০ হলে বন্ধ)" value={target} max={100000} onChange={(n) => t.saveSettings({ zikrTarget: n })} />
				</div>
			</Card>

			<Card title="গত ৭ দিনের জিকির">
				<div className="stack" style={{ gap: 6 }}>
					{history.map((d) => (
						<div key={d} className="row" style={{ justifyContent: "space-between" }}>
							<span>{fmtDate(d, { weekday: "short", day: "numeric", month: "short" })}</span>
							<b>{bn(zikrTotal(t.days[d]))}</b>
						</div>
					))}
				</div>
			</Card>
		</div>
	);
}
