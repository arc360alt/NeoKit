"use client";

import { useState } from "react";
import { Lock, LockOpen } from "lucide-react";
import { cn } from "@/utils/ui";

type Swatch = { hue: number; sat: number; light: number; locked: boolean };

// Fixed starting palette so the server and client render the same thing.
const INITIAL: Swatch[] = [
	{ hue: 172, sat: 38, light: 40, locked: false },
	{ hue: 40, sat: 66, light: 56, locked: false },
	{ hue: 14, sat: 62, light: 58, locked: false },
	{ hue: 220, sat: 30, light: 30, locked: false },
	{ hue: 48, sat: 40, light: 88, locked: false },
];

function hslToHex(h: number, s: number, l: number) {
	const sat = s / 100;
	const light = l / 100;
	const a = sat * Math.min(light, 1 - light);
	const channel = (n: number) => {
		const k = (n + h / 30) % 12;
		const value = light - a * Math.max(-1, Math.min(k - 3, 9 - k, 1));
		return Math.round(value * 255)
			.toString(16)
			.padStart(2, "0");
	};
	return `#${channel(0)}${channel(8)}${channel(4)}`.toUpperCase();
}

/** A random but pleasant palette: one base hue spread around the wheel. */
function shuffle(swatches: Swatch[]): Swatch[] {
	const base = Math.random() * 360;
	const spread = 20 + Math.random() * 40;
	return swatches.map((swatch, index) =>
		swatch.locked
			? swatch
			: {
					hue: Math.round((base + (index - 2) * spread + 360) % 360),
					sat: Math.round(30 + Math.random() * 45),
					light: Math.round(25 + Math.random() * 60),
					locked: false,
				},
	);
}

/**
 * A row of colour swatches, like the Palette tool in NeoTool. Click the strip to
 * generate new colours; click a swatch's lock to keep it.
 */
export function PaletteStrip() {
	const [swatches, setSwatches] = useState(INITIAL);

	const toggleLock = (index: number) =>
		setSwatches((current) =>
			current.map((swatch, i) =>
				i === index ? { ...swatch, locked: !swatch.locked } : swatch,
			),
		);

	return (
		<div className="relative flex size-full items-center justify-center px-5 pt-4 pb-8">
			<button
				type="button"
				aria-label="Shuffle colours"
				className="absolute inset-0 cursor-pointer"
				onClick={() => setSwatches((current) => shuffle(current))}
			/>
			<div className="pointer-events-none relative flex h-full w-full max-w-sm -rotate-2 overflow-hidden rounded-lg border shadow-md">
				{swatches.map((swatch, index) => {
					const hex = hslToHex(swatch.hue, swatch.sat, swatch.light);
					const onDark = swatch.light < 55;
					const LockIcon = swatch.locked ? Lock : LockOpen;
					return (
						<div
							key={index}
							className={cn(
								"flex flex-1 flex-col items-center justify-end gap-1.5 pb-2 transition-colors duration-300",
								onDark ? "text-white" : "text-black",
							)}
							style={{ backgroundColor: hex }}
						>
							<button
								type="button"
								aria-label={`${swatch.locked ? "Unlock" : "Lock"} ${hex}`}
								aria-pressed={swatch.locked}
								className={cn(
									"pointer-events-auto flex size-6 cursor-pointer items-center justify-center rounded-md transition-opacity",
									swatch.locked
										? "opacity-100"
										: "opacity-45 hover:opacity-100",
								)}
								onClick={() => toggleLock(index)}
							>
								<LockIcon className="size-3.5" />
							</button>
							<span className="font-mono text-[10px] font-medium tracking-tight">
								{hex.slice(1)}
							</span>
						</div>
					);
				})}
			</div>
		</div>
	);
}
