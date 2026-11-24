const env = import.meta.env;

export const API = {
	backend:
		(env.VITE_BACKEND_URL as string | undefined) ||
		"https://appsbackend.lokhalapps.com/v1",
};

export const APP = {
	name: "Amal/আমল",
	storagePrefix: "ramadan_habit_tracker",
};

/**
 * Daily charge as provided by the product owner. VAT/SD handling is not
 * confirmed with the backend; set VITE_PRICE_NOTE (e.g. tax inclusion) once known.
 */
export const SUBSCRIPTION = {
	amount: (env.VITE_DAILY_CHARGE as string | undefined) || "৳২.৭৮",
	billing: "প্রতিদিন",
	taxNote: (env.VITE_PRICE_NOTE as string | undefined) || null,
	eligibilityBn: "সাবস্ক্রিপশন সুবিধা শুধুমাত্র Robi Circle ব্যবহারকারীদের জন্য।",
	eligibilityEn: "Subscription is exclusively available to Robi Circle users.",
	termsUrl: (env.VITE_TERMS_URL as string | undefined) || null,
	privacyUrl: (env.VITE_PRIVACY_URL as string | undefined) || null,
};