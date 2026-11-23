import { useEffect, useState } from "react";
import { APP } from "../config/app";

const KEY = `${APP.storagePrefix}_theme`;
type Theme = "light" | "dark";

function initial(): Theme {
	try {
		const saved = localStorage.getItem(KEY);
		if (saved === "light" || saved === "dark") return saved;
	} catch {
		/* ignore */
	}
	return window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export function useTheme() {
	const [theme, setTheme] = useState<Theme>(initial);

	useEffect(() => {
		document.documentElement.dataset.theme = theme;
		try {
			localStorage.setItem(KEY, theme);
		} catch {
			/* ignore */
		}
	}, [theme]);

	return { theme, toggle: () => setTheme((t) => (t === "dark" ? "light" : "dark")) };
}
