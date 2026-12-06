"use client";

import { useEffect, useState } from "react";
import { Download } from "lucide-react";
import { FaApple, FaLinux, FaWindows } from "react-icons/fa6";
import { Button } from "@/components/ui/button";
import {
	formatBytes,
	HUB_RELEASES_URL,
	PLATFORMS,
	type PlatformId,
	type ReleaseAsset,
} from "@/site/downloads";
import { cn } from "@/utils/ui";

const ICONS: Record<PlatformId, React.ComponentType<{ className?: string }>> = {
	windows: FaWindows,
	macos: FaApple,
	linux: FaLinux,
};

const FORMAT_LABELS: Record<string, string> = {
	exe: "Installer",
	msi: "Installer",
	dmg: "Disk image",
	pkg: "Installer",
	appimage: "AppImage",
	deb: "Debian package",
	rpm: "RPM package",
};

function detectPlatform(): PlatformId | null {
	if (typeof navigator === "undefined") return null;
	const nav = navigator as Navigator & {
		userAgentData?: { platform?: string };
	};
	const source = (
		nav.userAgentData?.platform ||
		nav.platform ||
		nav.userAgent
	).toLowerCase();
	if (source.includes("win")) return "windows";
	if (source.includes("mac")) return "macos";
	if (source.includes("linux") && !source.includes("android")) return "linux";
	return null;
}

export function PlatformCards({
	assets,
}: {
	assets: Partial<Record<PlatformId, ReleaseAsset>>;
}) {
	const [detected, setDetected] = useState<PlatformId | null>(null);

	useEffect(() => {
		setDetected(detectPlatform());
	}, []);

	return (
		<div className="grid gap-6 md:grid-cols-3">
			{PLATFORMS.map((platform) => {
				const asset = assets[platform.id];
				const Icon = ICONS[platform.id];
				const isDetected = detected === platform.id;

				return (
					<div
						key={platform.id}
						id={platform.id}
						className={cn(
							"bg-background/60 relative flex scroll-mt-20 flex-col gap-5 rounded-xl border p-6",
							isDetected && "border-foreground/40 shadow-lg",
						)}
					>
						{isDetected && (
							<span className="bg-secondary border-secondary-border text-secondary-foreground absolute top-4 right-4 rounded-full border px-2.5 py-0.5 text-xs font-medium">
								Your system
							</span>
						)}
						<div className="bg-secondary border-secondary-border text-secondary-foreground flex size-12 items-center justify-center rounded-md border">
							<Icon className="size-6" />
						</div>
						<div className="flex flex-col gap-1">
							<h2 className="text-2xl font-bold tracking-tight">
								{platform.name}
							</h2>
							{asset ? (
								<p className="text-muted-foreground text-sm">
									{[
										FORMAT_LABELS[asset.format.toLowerCase()] ?? asset.format,
										asset.arch,
										formatBytes(asset.size),
									]
										.filter(Boolean)
										.join(" · ")}
								</p>
							) : (
								<p className="text-muted-foreground text-sm">
									Not in this release yet
								</p>
							)}
						</div>
						<div className="mt-auto flex flex-col gap-2">
							{asset ? (
								<>
									<a href={asset.url} download>
										<Button
											className="h-10 w-full"
											variant={isDetected || !detected ? "default" : "outline"}
										>
											<Download />
											Download for {platform.name}
										</Button>
									</a>
									<span className="text-muted-foreground truncate text-center text-xs">
										{asset.fileName}
									</span>
								</>
							) : (
								<a
									href={HUB_RELEASES_URL}
									target="_blank"
									rel="noopener noreferrer"
								>
									<Button variant="outline" className="h-10 w-full">
										See all releases
									</Button>
								</a>
							)}
						</div>
					</div>
				);
			})}
		</div>
	);
}
