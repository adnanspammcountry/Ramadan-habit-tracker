import { Tracker } from "../hooks/useTracker";
import { Card, NumberField } from "./ui";

export function SettingsView({
	t,
	phone,
	offline,
	onLogout,
}: {
	t: Tracker;
	phone: string;
	offline: boolean;
	onLogout: () => void;
}) {
	const s = t.settings;
	return (
		<div className="stack">
			<Card title="রমজান">
				<div className="stack">
					<label className="field">
						রমজানের প্রথম দিনের তারিখ
						<input
							className="input"
							type="date"
							value={s.ramadanStart ?? ""}
							onChange={(e) => t.saveSettings({ ramadanStart: e.target.value || null })}
						/>
					</label>
					<div className="row" role="group" aria-label="রমজানের দিনসংখ্যা">
						<span>দিনসংখ্যা:</span>
						{([29, 30] as const).map((n) => (
							<button key={n} className="chip" aria-pressed={s.ramadanLength === n} onClick={() => t.saveSettings({ ramadanLength: n })}>
								{n === 29 ? "২৯ দিন" : "৩০ দিন"}
							</button>
						))}
					</div>
				</div>
			</Card>

			<Card title="লক্ষ্য">
				<div className="grid2">
					<NumberField label="কুরআন: দৈনিক লক্ষ্য (পৃষ্ঠা, ০ হলে বন্ধ)" value={s.quranGoalPages} max={604} onChange={(n) => t.saveSettings({ quranGoalPages: n })} />
					<NumberField label="কুরআনের মোট পৃষ্ঠা (খতমের জন্য)" value={s.quranTotalPages} min={1} max={2000} onChange={(n) => t.saveSettings({ quranTotalPages: n })} />
					<NumberField label="জিকির: দৈনিক লক্ষ্য (০ হলে বন্ধ)" value={s.zikrTarget} max={100000} onChange={(n) => t.saveSettings({ zikrTarget: n })} />
				</div>
			</Card>

			<Card title="অ্যাকাউন্ট">
				<p className="muted">লগইন করা নম্বর: {phone}</p>
				<p className="muted">
					সাবস্ক্রিপশন: সক্রিয়{offline ? " (অফলাইনে সর্বশেষ সফল যাচাই অনুযায়ী)" : ""}
				</p>
				<button className="btn btn-danger" style={{ marginTop: 12 }} onClick={onLogout}>লগআউট</button>
			</Card>
		</div>
	);
}
