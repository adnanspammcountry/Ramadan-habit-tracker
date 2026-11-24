import { useState } from "react";
import { useTracker } from "../hooks/useTracker";
import { TodayView, ViewId } from "../components/TodayView";
import { FastingView } from "../components/FastingView";
import { ZikrView } from "../components/ZikrView";
import { HabitsView } from "../components/HabitsView";
import { StatsView } from "../components/StatsView";
import { SettingsView } from "../components/SettingsView";
import { Logo } from "../components/ui";
import { APP } from "../config/app";
import { bn, fmtDate, todayKey } from "../lib/dates";
import { ramadanDay } from "../lib/progress";

const NAV: { id: ViewId; label: string }[] = [
	{ id: "today", label: "আজ" },
	{ id: "fasting", label: "রোজা" },
	{ id: "zikr", label: "জিকির" },
	{ id: "habits", label: "অভ্যাস" },
	{ id: "stats", label: "পরিসংখ্যান" },
];

export function Dashboard({
	phone,
	offline,
	theme,
	toggleTheme,
	onLogout,
}: {
	phone: string;
	offline: boolean;
	theme: "light" | "dark";
	toggleTheme: () => void;
	onLogout: () => void;
}) {
	const t = useTracker(phone);
	const [view, setView] = useState<ViewId>("today");
	const [date, setDate] = useState(todayKey());
	const today = todayKey();

	if (t.error && !t.ready) {
		return <main className="shell"><p className="error" role="alert">{t.error}</p></main>;
	}
	if (!t.ready) {
		return <main className="shell"><p role="status">লোড হচ্ছে…</p></main>;
	}

	const { ramadanStart, ramadanLength } = t.settings;
	const day = ramadanDay(ramadanStart, today);
	const dayLabel =
		day === null
			? null
			: day < 1
				? `রমজান শুরু হতে ${bn(1 - day)} দিন বাকি`
				: day > ramadanLength
					? "রমজান সমাপ্ত"
					: `রমজান — দিন ${bn(day)}`;

	return (
		<div className="shell">
			<header className="topbar">
				<div className="row">
					<Logo size={38} />
					<div>
						<span className="login-brand">{APP.name}</span>
						<h1>আসসালামু আলাইকুম</h1>
						<p className="muted">
							{fmtDate(today, { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
							{dayLabel && ` · ${dayLabel}`}
						</p>
					</div>
				</div>
				<div className="row">
					<button className="btn btn-sm" onClick={toggleTheme} aria-pressed={theme === "dark"}>
						{theme === "dark" ? "দিনের মোড" : "রাতের মোড"}
					</button>
					<button className="btn btn-sm" onClick={() => setView("settings")} aria-current={view === "settings" ? "page" : undefined}>
						সেটিংস
					</button>
				</div>
			</header>

			{offline && (
				<p className="muted" role="status" style={{ marginBottom: 12 }}>
					ইন্টারনেট নেই — অফলাইনে চলছে। আপনার তথ্য ডিভাইসে সংরক্ষিত হচ্ছে।
				</p>
			)}
			{t.error && <p className="error" role="alert">{t.error}</p>}

			<nav className="nav" aria-label={APP.name}>
				{NAV.map((n) => (
					<button key={n.id} aria-current={view === n.id ? "page" : undefined} onClick={() => setView(n.id)}>
						{n.label}
					</button>
				))}
			</nav>

			<main>
				{view === "today" && <TodayView t={t} date={date} setDate={setDate} go={setView} />}
				{view === "fasting" && <FastingView t={t} date={date} setDate={setDate} go={setView} />}
				{view === "zikr" && <ZikrView t={t} date={date} />}
				{view === "habits" && <HabitsView t={t} />}
				{view === "stats" && <StatsView t={t} setDate={setDate} go={setView} />}
				{view === "settings" && <SettingsView t={t} phone={phone} offline={offline} onLogout={onLogout} />}
			</main>
		</div>
	);
}