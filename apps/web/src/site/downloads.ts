export const HUB_REPO = "arc360alt/NeoKit-Hub";
export const HUB_REPO_URL = `https://github.com/${HUB_REPO}`;
export const HUB_RELEASES_URL = `${HUB_REPO_URL}/releases`;

/** How often (seconds) the latest release is fetched again from GitHub. */
export const RELEASE_REVALIDATE_SECONDS = 600;

export type PlatformId = "windows" | "macos" | "linux";

export type PlatformInfo = {
	id: PlatformId;
	name: string;
	/** Matches the asset file name for this platform. */
	match: RegExp;
};

export const PLATFORMS: PlatformInfo[] = [
	{ id: "windows", name: "Windows", match: /\.(exe|msi)$/i },
	{ id: "macos", name: "macOS", match: /\.(dmg|pkg)$/i },
	{ id: "linux", name: "Linux", match: /\.(AppImage|deb|rpm)$/i },
];

export type ReleaseAsset = {
	platform: PlatformId;
	fileName: string;
	url: string;
	size: number;
	/** e.g. "x64", "arm64", read from the file name when present. */
	arch?: string;
	format: string;
};

export type LatestRelease = {
	version: string;
	name: string;
	publishedAt: string;
	url: string;
	assets: Partial<Record<PlatformId, ReleaseAsset>>;
};

type GithubAsset = {
	name: string;
	size: number;
	browser_download_url: string;
};

type GithubRelease = {
	tag_name: string;
	name: string | null;
	published_at: string;
	html_url: string;
	assets: GithubAsset[];
};

function readArch(fileName: string) {
	const match = fileName.match(/(x86_64|x64|amd64|arm64|aarch64|universal)/i);
	if (!match) return undefined;
	const arch = match[1].toLowerCase();
	if (arch === "x86_64" || arch === "amd64") return "x64";
	if (arch === "aarch64") return "arm64";
	return arch;
}

/** Fetches the latest NeoKit Hub release, or null if GitHub can't be reached. */
export async function getLatestRelease(): Promise<LatestRelease | null> {
	try {
		const response = await fetch(
			`https://api.github.com/repos/${HUB_REPO}/releases/latest`,
			{
				headers: { Accept: "application/vnd.github+json" },
				next: { revalidate: RELEASE_REVALIDATE_SECONDS },
			},
		);
		if (!response.ok) return null;

		const release = (await response.json()) as GithubRelease;
		const assets: LatestRelease["assets"] = {};

		for (const platform of PLATFORMS) {
			const asset = release.assets.find((a) => platform.match.test(a.name));
			if (!asset) continue;
			assets[platform.id] = {
				platform: platform.id,
				fileName: asset.name,
				url: asset.browser_download_url,
				size: asset.size,
				arch: readArch(asset.name),
				format: asset.name.split(".").pop() ?? "",
			};
		}

		return {
			version: release.tag_name,
			name: release.name || release.tag_name,
			publishedAt: release.published_at,
			url: release.html_url,
			assets,
		};
	} catch {
		return null;
	}
}

export function formatBytes(bytes: number) {
	const mb = bytes / (1024 * 1024);
	return `${mb >= 100 ? Math.round(mb) : mb.toFixed(1)} MB`;
}
