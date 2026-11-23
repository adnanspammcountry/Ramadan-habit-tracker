import {
	DayRecord,
	Habit,
	PRAYERS,
	Settings,
	ZIKR_IDS,
} from "../db/types";
import { diffDays } from "./dates";

/** A habit counts on a day from its creation day until (not including) its deletion day. */
export const activeHabits = (habits: Habit[], date: string) =>
	habits.filter(
		(h) => h.createdOn <= date && (!h.deletedOn || date < h.deletedOn),
	);

export const zikrTotal = (rec?: DayRecord) =>
	rec ? ZIKR_IDS.reduce((sum, id) => sum + (rec.zikr[id] ?? 0), 0) : 0;

export function dayProgress(
	rec: DayRecord | undefined,
	date: string,
	habits: Habit[],
	s: Settings,
) {
	let done = 0;
	let total = 0;

	for (const p of PRAYERS) {
		total += 1;
		if (rec?.salah[p]) done += 1;
	}
	if (s.quranGoalPages > 0) {
		total += 1;
		if ((rec?.quranPages ?? 0) >= s.quranGoalPages) done += 1;
	}
	if (rec?.fasting !== "excused") {
		total += 1;
		if (rec?.fasting === "fasted") done += 1;
	}
	if (s.zikrTarget > 0) {
		total += 1;
		if (zikrTotal(rec) >= s.zikrTarget) done += 1;
	}
	for (const h of activeHabits(habits, date)) {
		total += 1;
		if (rec?.habits[h.id]) done += 1;
	}

	return { done, total, percent: total ? (done / total) * 100 : 0 };
}

export function ramadanDay(start: string | null, date: string) {
	return start ? diffDays(start, date) + 1 : null;
}

export function encouragement(percent: number) {
	if (percent >= 100) return "আলহামদুলিল্লাহ, আজকের সব আমল সম্পন্ন!";
	if (percent >= 50) return "মাশাআল্লাহ, আর একটু বাকি। চালিয়ে যান।";
	if (percent > 0) return "ভালো শুরু হয়েছে। ছোট ছোট আমলই ধারাবাহিকতা গড়ে।";
	return "বিসমিল্লাহ বলে আজকের আমল শুরু করুন।";
}
