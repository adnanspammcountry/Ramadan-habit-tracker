import { ReactNode } from "react";
import { bnPercent } from "../lib/dates";

export function ProgressBar({ percent, label }: { percent: number; label: string }) {
	const p = Math.max(0, Math.min(100, percent));
	return (
		<div
			className="bar"
			role="progressbar"
			aria-label={label}
			aria-valuemin={0}
			aria-valuemax={100}
			aria-valuenow={Math.round(p)}
			aria-valuetext={bnPercent(p)}
		>
			<span style={{ width: `${p}%` }} />
		</div>
	);
}

export function Card({
	title,
	action,
	children,
}: {
	title?: string;
	action?: ReactNode;
	children: ReactNode;
}) {
	return (
		<section className="card">
			{title && (
				<h2>
					<span>{title}</span>
					{action}
				</h2>
			)}
			{children}
		</section>
	);
}

export function Logo({ size = 40 }: { size?: number }) {
	return <img src="/assets/logo.svg" width={size} height={size} alt="" aria-hidden="true" style={{ display: "block", flex: "none" }} />;
}

export function NumberField({
	label,
	value,
	min = 0,
	max,
	onChange,
}: {
	label: string;
	value: number;
	min?: number;
	max?: number;
	onChange: (n: number) => void;
}) {
	return (
		<label className="field">
			{label}
			<input
				className="input"
				type="number"
				inputMode="numeric"
				min={min}
				max={max}
				value={value}
				onChange={(e) => {
					const n = Number(e.target.value);
					if (Number.isFinite(n)) onChange(Math.min(max ?? Infinity, Math.max(min, Math.round(n))));
				}}
			/>
		</label>
	);
}
