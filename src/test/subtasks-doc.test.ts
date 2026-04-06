import { describe, expect, it } from "bun:test";

describe("Subtasks docs", () => {
	it("includes a Subtasks section in CLI-INSTRUCTIONS.md with examples", async () => {
		const content = await Bun.file("CLI-INSTRUCTIONS.md").text();
		expect(content).toContain("## Subtasks");
		expect(content).toContain("backlog task create -p 14");
	});
});
