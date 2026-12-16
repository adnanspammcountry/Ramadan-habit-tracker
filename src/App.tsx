import { useEffect, useState } from "react";
import { AuthSession, clearStoredAuthSession, getStoredAuthSession } from "./lib/auth";
import { Access, ENFORCE_STATUS_CHECK, checkAccess, clearVerification } from "./lib/access";
import { useTheme } from "./hooks/useTheme";
import { Landing } from "./pages/Landing";
import { Gate } from "./pages/Gate";
import { Dashboard } from "./pages/Dashboard";

// Right after OTP verification the operator may still be completing the first
// charge, so the status can lag. Re-check a few times for a fresh login only.
const FRESH_LOGIN_MS = 10 * 60 * 1000;
const RECHECKS = 10;
const RECHECK_DELAY_MS = 6000;
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export default function App() {
	const { theme, toggle } = useTheme();
	const [session, setSession] = useState<AuthSession | null>(getStoredAuthSession);
	const [access, setAccess] = useState<Access | null>(null);

	const [attempt, setAttempt] = useState(0);
	const [waiting, setWaiting] = useState(false);
	const phone = session?.user.phone;
	const verify = () => setAttempt((n) => n + 1);

	useEffect(() => {
		setAccess(null);
		if (!phone) return;
		if (!ENFORCE_STATUS_CHECK) {
			setAccess({ state: "active", offline: false });
			return;
		}
		let cancelled = false;
		const fresh = !!session && Date.now() - session.createdAt < FRESH_LOGIN_MS;
		void (async () => {
			let result = await checkAccess(phone);
			for (let i = 0; fresh && result.state === "inactive" && i < RECHECKS; i++) {
				if (cancelled) return;
				setWaiting(true);
				await sleep(RECHECK_DELAY_MS);
				if (cancelled) return;
				result = await checkAccess(phone);
			}
			if (cancelled) return;
			setWaiting(false);
			setAccess(result);
		})();
		return () => {
			cancelled = true;
			setWaiting(false);
		};
	}, [phone, attempt]);

	const logout = () => {
		clearStoredAuthSession();
		clearVerification();
		setSession(null);
		setAccess(null);
	};

	if (!session) return <Landing onAuthed={setSession} />;

	if (!access) return <Gate phase="checking" waiting={waiting} onRetry={verify} onLogout={logout} />;
	if (access.state === "inactive") return <Gate phase="inactive" status={access.status} onRetry={verify} onLogout={logout} />;
	if (access.state === "error")
		return <Gate phase="error" message={access.message} onRetry={verify} onLogout={logout} />;

	return (
		<Dashboard
			key={session.user.phone}
			phone={session.user.phone}
			offline={access.offline}
			theme={theme}
			toggleTheme={toggle}
			onLogout={logout}
		/>
	);
}
