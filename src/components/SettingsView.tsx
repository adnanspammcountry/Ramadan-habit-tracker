import { useState } from "react";
import { Tracker } from "../hooks/useTracker";
import { bdAppsApi } from "../services/api";
import { SUBSCRIPTION } from "../config/app";
import { ENFORCE_STATUS_CHECK } from "../lib/access";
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
	const [busy, setBusy] = useState(false);
	const [unsubError, setUnsubError] = useState<string | null>(null);

	const unsubscribe = async () => {
		const ok = window.confirm(
			`আপনি কি নিশ্চিত যে ${phone} নম্বরের সাবস্ক্রিপশন বাতিল করবেন?\n\nবাতিল করলে এই অ্যাপে আর প্রবেশ করা যাবে না। আপনার ডিভাইসে সংরক্ষিত আমলের তথ্য মুছবে না।`,
		);
		if (!ok) return;
		setBusy(true);
		setUnsubError(null);
		try {
			await bdAppsApi.unsubscribe(phone);
			window.alert("আপনার সাবস্ক্রিপশন বাতিল হয়েছে।");
			onLogout();
		} catch (e) {
			const msg = (e as Error).message;
			const offline = !navigator.onLine || /failed to fetch|networkerror|load failed/i.test(msg);
			setUnsubError(
				/[\u0980-\u09FF]/.test(msg)
					? msg
					: offline
						? "সাবস্ক্রিপশন বাতিল করা যায়নি। ইন্টারনেট সংযোগ দেখে আবার চেষ্টা করুন।"
						: `সাবস্ক্রিপশন বাতিল করা যায়নি। সার্ভারের বার্তা: ${msg}`,
			);
		} finally {
			setBusy(false);
		}
	};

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
					{ENFORCE_STATUS_CHECK
						? `সাবস্ক্রিপশন: সক্রিয়${offline ? " (অফলাইনে সর্বশেষ সফল যাচাই অনুযায়ী)" : ""}`
						: "সাবস্ক্রিপশন: লগইনের সময় BDApps-এ নিশ্চিত হয়েছে"}
				</p>
				<p className="muted">
					চার্জ: {SUBSCRIPTION.billing} {SUBSCRIPTION.amount}
				</p>
				<div className="row" style={{ marginTop: 12 }}>
					<button className="btn" onClick={onLogout} disabled={busy}>লগআউট</button>
					<button className="btn btn-danger" onClick={unsubscribe} disabled={busy}>
						{busy ? "বাতিল হচ্ছে…" : "সাবস্ক্রিপশন বাতিল করুন (Unsubscribe)"}
					</button>
				</div>
				{unsubError && <p className="error" role="alert" style={{ marginTop: 10 }}>{unsubError}</p>}
			</Card>
		</div>
	);
}
