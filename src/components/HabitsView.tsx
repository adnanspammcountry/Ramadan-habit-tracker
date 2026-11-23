import { FormEvent, useState } from "react";
import { Tracker } from "../hooks/useTracker";
import { Card } from "./ui";

export function HabitsView({ t }: { t: Tracker }) {
	const [name, setName] = useState("");
	const [editing, setEditing] = useState<string | null>(null);
	const [draft, setDraft] = useState("");
	const current = t.habits.filter((h) => !h.deletedOn);

	const add = (e: FormEvent) => {
		e.preventDefault();
		t.addHabit(name);
		setName("");
	};

	return (
		<div className="stack">
			<Card title="নতুন অভ্যাস">
				<form className="row" onSubmit={add}>
					<input
						className="input"
						style={{ flex: 1, minWidth: 180 }}
						placeholder="যেমন: তাহাজ্জুদ, সদকা, সকালের জিকির"
						aria-label="অভ্যাসের নাম"
						maxLength={60}
						value={name}
						onChange={(e) => setName(e.target.value)}
					/>
					<button className="btn btn-primary" disabled={!name.trim()}>যোগ করুন</button>
				</form>
				<p className="muted" style={{ marginTop: 8 }}>
					নতুন অভ্যাস যোগের দিন থেকে হিসাবে আসে। মুছলে আগের দিনের হিসাব অক্ষুণ্ণ থাকে, মোছার দিন থেকে বাদ যায়।
				</p>
			</Card>

			<Card title="আমার অভ্যাসসমূহ">
				{current.length === 0 ? (
					<p className="muted">কোনো অভ্যাস নেই।</p>
				) : (
					<div className="stack" style={{ gap: 10 }}>
						{current.map((h) => (
							<div key={h.id} className="row" style={{ justifyContent: "space-between" }}>
								{editing === h.id ? (
									<form
										className="row"
										style={{ flex: 1 }}
										onSubmit={(e) => {
											e.preventDefault();
											t.renameHabit(h.id, draft);
											setEditing(null);
										}}
									>
										<input className="input" style={{ flex: 1, minWidth: 140 }} aria-label="অভ্যাসের নাম সম্পাদনা" maxLength={60} value={draft} onChange={(e) => setDraft(e.target.value)} autoFocus />
										<button className="btn btn-sm btn-primary" disabled={!draft.trim()}>সংরক্ষণ</button>
										<button type="button" className="btn btn-sm" onClick={() => setEditing(null)}>বাতিল</button>
									</form>
								) : (
									<>
										<span>{h.name}</span>
										<span className="row">
											<button className="btn btn-sm" onClick={() => { setEditing(h.id); setDraft(h.name); }}>সম্পাদনা</button>
											<button
												className="btn btn-sm btn-danger"
												onClick={() => window.confirm(`"${h.name}" মুছে ফেলবেন?`) && t.removeHabit(h.id)}
											>
												মুছুন
											</button>
										</span>
									</>
								)}
							</div>
						))}
					</div>
				)}
			</Card>
		</div>
	);
}
