import { useCallback, useEffect, useRef, useState } from "react";
import { HabitStore, openHabitStore } from "../db/store";
import {
	DEFAULT_SETTINGS,
	DayRecord,
	FastStatus,
	Habit,
	Prayer,
	Settings,
	ZikrId,
	emptyDay,
} from "../db/types";
import { todayKey } from "../lib/dates";

export function useTracker(phone: string) {
	const storeRef = useRef<HabitStore | null>(null);
	const daysRef = useRef<Record<string, DayRecord>>({});
	const [days, setDays] = useState<Record<string, DayRecord>>({});
	const [habits, setHabits] = useState<Habit[]>([]);
	const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
	const [ready, setReady] = useState(false);
	const [error, setError] = useState<string | null>(null);

	useEffect(() => {
		let cancelled = false;
		setReady(false);
		openHabitStore(phone)
			.then(async (store) => {
				const [d, h, s] = await Promise.all([
					store.getAll<DayRecord>("days"),
					store.getAll<Habit>("habits"),
					store.getAll<Settings & { key: string }>("settings"),
				]);
				if (cancelled) return;
				storeRef.current = store;
				daysRef.current = Object.fromEntries(d.map((r) => [r.date, r]));
				setDays(daysRef.current);
				setHabits(h);
				setSettings({ ...DEFAULT_SETTINGS, ...(s[0] ?? {}) });
				setReady(true);
			})
			.catch(() => {
				if (!cancelled)
					setError("ডিভাইসে তথ্য সংরক্ষণ চালু করা যায়নি। ব্রাউজারের প্রাইভেট মোড বন্ধ করে আবার চেষ্টা করুন।");
			});
		return () => {
			cancelled = true;
		};
	}, [phone]);

	const persist = useCallback((store: "days" | "habits" | "settings", v: unknown) => {
		storeRef.current?.put(store, v).catch(() => setError("তথ্য সংরক্ষণ করা যায়নি।"));
	}, []);

	const updateDay = useCallback(
		(date: string, fn: (d: DayRecord) => DayRecord) => {
			const next = fn(daysRef.current[date] ?? emptyDay(date));
			daysRef.current = { ...daysRef.current, [date]: next };
			setDays(daysRef.current);
			persist("days", next);
		},
		[persist],
	);

	const toggleSalah = (date: string, p: Prayer) =>
		updateDay(date, (d) => ({ ...d, salah: { ...d.salah, [p]: !d.salah[p] } }));

	const setQuranPages = (date: string, pages: number) =>
		updateDay(date, (d) => ({ ...d, quranPages: Math.max(0, Math.round(pages)) }));

	const setFasting = (date: string, status?: FastStatus) =>
		updateDay(date, (d) => ({ ...d, fasting: status }));

	const bumpZikr = (date: string, id: ZikrId, delta: number) =>
		updateDay(date, (d) => ({
			...d,
			zikr: { ...d.zikr, [id]: Math.max(0, (d.zikr[id] ?? 0) + delta) },
		}));

	const resetZikr = (date: string, id: ZikrId) =>
		updateDay(date, (d) => ({ ...d, zikr: { ...d.zikr, [id]: 0 } }));

	const toggleHabit = (date: string, id: string) =>
		updateDay(date, (d) => ({ ...d, habits: { ...d.habits, [id]: !d.habits[id] } }));

	const addHabit = (name: string) => {
		const clean = name.trim();
		if (!clean) return;
		const habit: Habit = {
			id: crypto.randomUUID(),
			name: clean,
			createdOn: todayKey(),
		};
		setHabits((prev) => [...prev, habit]);
		persist("habits", habit);
	};

	const renameHabit = (id: string, name: string) => {
		const clean = name.trim();
		if (!clean) return;
		setHabits((prev) =>
			prev.map((h) => {
				if (h.id !== id) return h;
				const next = { ...h, name: clean };
				persist("habits", next);
				return next;
			}),
		);
	};

	const removeHabit = (id: string) => {
		setHabits((prev) =>
			prev.map((h) => {
				if (h.id !== id) return h;
				const next = { ...h, deletedOn: todayKey() };
				persist("habits", next);
				return next;
			}),
		);
	};

	const saveSettings = (patch: Partial<Settings>) => {
		const next = { ...settings, ...patch };
		setSettings(next);
		persist("settings", { key: "main", ...next });
	};

	return {
		ready,
		error,
		days,
		habits,
		settings,
		toggleSalah,
		setQuranPages,
		setFasting,
		bumpZikr,
		resetZikr,
		toggleHabit,
		addHabit,
		renameHabit,
		removeHabit,
		saveSettings,
	};
}

export type Tracker = ReturnType<typeof useTracker>;
