import { hashPassword, verifyPassword } from "./password";

describe("password utilities", () => {
  it("stores a one-way hash and verifies the original password", async () => {
    const password = "correct horse battery staple";
    const passwordHash = await hashPassword(password);

    expect(passwordHash).not.toBe(password);
    await expect(verifyPassword(password, passwordHash)).resolves.toBe(true);
  });

  it("rejects an incorrect password", async () => {
    const passwordHash = await hashPassword("correct horse battery staple");

    await expect(
      verifyPassword("incorrect password", passwordHash),
    ).resolves.toBe(false);
  });
});
