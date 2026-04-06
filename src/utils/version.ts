// This will be replaced at build time for compiled executables
declare const __EMBEDDED_VERSION__: string | undefined;

/**
 * Get the version from package.json or embedded version
 * If running from a local checkout with git available, append a dev marker with short commit SHA and cwd
 * @returns The version string from package.json or embedded at build time
 */
export async function getVersion(): Promise<string> {
	// If this is a compiled executable with embedded version, use that
	if (typeof __EMBEDDED_VERSION__ !== "undefined") {
		return String(__EMBEDDED_VERSION__);
	}

	// In development, read from package.json
	try {
		const packageJson = await Bun.file("package.json").json();
		const baseVersion = packageJson.version || "0.0.0";

		// Try to get git short SHA if git is available (local checkout)
		try {
			const subprocess = Bun.spawn(["git", "rev-parse", "--short", "HEAD"], {
				stdin: "ignore",
				stdout: "pipe",
				stderr: "pipe",
			});
			const stdoutPromise = subprocess.stdout ? new Response(subprocess.stdout).text() : Promise.resolve("");
			const stderrPromise = subprocess.stderr ? new Response(subprocess.stderr).text() : Promise.resolve("");
			const [exitCode, stdout, stderr] = await Promise.all([subprocess.exited, stdoutPromise, stderrPromise]);
			if (exitCode === 0 && stdout) {
				const sha = stdout.trim();
				const cwd = process.cwd();
				return `${baseVersion} (dev ${sha} @ ${cwd})`;
			}
		} catch {
			// ignore git failures
		}

		// Fallback: if .git exists, mark as dev build without SHA (best-effort)
		try {
			const gitDir = Bun.file(".git");
			if (gitDir && typeof (gitDir as any).exists === "function") {
				const exists = await (gitDir as any).exists();
				if (exists) {
					const cwd = process.cwd();
					return `${baseVersion} (dev @ ${cwd})`;
				}
			} else {
				// If exists() not available, still return dev marker as best-effort
				const cwd = process.cwd();
				return `${baseVersion} (dev @ ${cwd})`;
			}
		} catch {
			// ignore
		}

		return baseVersion;
	} catch {
		return "0.0.0";
	}
}
