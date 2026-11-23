import { useEffect, useState } from "react";
import { AuthSession, clearStoredAuthSession, getStoredAuthSession } from "./lib/auth";
import { Access, checkAccess, clearVerification } from "./lib/access";
import { useTheme } from "./hooks/useTheme";
import { Landing } from "./pages/Landing";
import { Gate } from "./pages/Gate";
import { Dashboard } from "./pages/Dashboard";

export default function App() {
	const { theme, toggle } = useTheme();
	const [session, setSession] = useState<AuthSession | null>(getStoredAuthSession);
	const [access, setAccess] = useState<Access | null>(null);

	const [attempt, setAttempt] = useState(0);
	const phone = session?.user.phone;
	const verify = () => setAttempt((n) => n + 1);

	useEffect(() => {
		setAccess(null);
		if (!phone) return;
		let cancelled = false;
		void checkAccess(phone).then((a) => {
			if (!cancelled) setAccess(a);
		});
		return () => {
			cancelled = true;
		};
	}, [phone, attempt]);

	const logout = () => {
		clearStoredAuthSession();
		clearVerification();
		setSession(null);
		setAccess(null);
	};

	if (!session) return <Landing onAuthed={setSession} />;

	if (!access) return <Gate phase="checking" onRetry={verify} onLogout={logout} />;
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
