import type { Metadata } from "next";
import Link from "next/link";
import { GithubIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { BasePage } from "../base-page";
import { Button } from "@/components/ui/button";
import { PlatformCards } from "@/components/download/platform-cards";
import { SITE_URL } from "@/site/brand";
import {
	getLatestRelease,
	HUB_RELEASES_URL,
	HUB_REPO,
	HUB_REPO_URL,
} from "@/site/downloads";

// Must be a literal for Next; keep in sync with RELEASE_REVALIDATE_SECONDS.
export const revalidate = 600;

export const metadata: Metadata = {
	title: "Download · NeoKit",
	description:
		"Download NeoKit Hub, the desktop app for NeoKit, for Windows, macOS and Linux.",
	alternates: {
		canonical: `${SITE_URL}/download`,
	},
};

export default async function DownloadPage() {
	const release = await getLatestRelease();

	return (
		<BasePage
			maxWidth="5xl"
			title="Download NeoKit"
			description="Get NeoKit Hub, the NeoKit desktop app. Free and open source, for Windows, macOS and Linux."
			action={
				release && (
					<p className="text-muted-foreground text-sm">
						Latest release{" "}
						<Link
							href={release.url}
							target="_blank"
							rel="noopener noreferrer"
							className="text-foreground font-medium underline underline-offset-4"
						>
							{release.version}
						</Link>{" "}
						·{" "}
						{new Date(release.publishedAt).toLocaleDateString("en-US", {
							year: "numeric",
							month: "long",
							day: "numeric",
							timeZone: "UTC",
						})}
					</p>
				)
			}
		>
			{release ? (
				<PlatformCards assets={release.assets} />
			) : (
				<div className="bg-background/60 flex flex-col items-center gap-4 rounded-xl border p-10 text-center">
					<p className="text-muted-foreground">
						We couldn't load the latest release right now. You can still get it
						from GitHub.
					</p>
					<Link
						href={HUB_RELEASES_URL}
						target="_blank"
						rel="noopener noreferrer"
					>
						<Button className="h-10 px-4">Open releases on GitHub</Button>
					</Link>
				</div>
			)}

			<div className="flex flex-col items-center gap-4 text-center">
				<p className="text-muted-foreground text-sm">
					Older versions, release notes and source code are on GitHub.
				</p>
				<div className="flex flex-wrap justify-center gap-3">
					<Link
						href={HUB_RELEASES_URL}
						target="_blank"
						rel="noopener noreferrer"
					>
						<Button variant="outline" className="bg-background h-10 px-4">
							All releases
						</Button>
					</Link>
					<Link href={HUB_REPO_URL} target="_blank" rel="noopener noreferrer">
						<Button variant="outline" className="bg-background h-10 px-4">
							<HugeiconsIcon icon={GithubIcon} />
							{HUB_REPO}
						</Button>
					</Link>
				</div>
			</div>
		</BasePage>
	);
}
