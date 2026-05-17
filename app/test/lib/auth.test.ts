import { describe, it, expect, beforeEach } from "vitest";
import { getToken, setToken, clearToken, getUser, setUser } from "~/lib/auth";

describe("auth helpers", () => {
  beforeEach(() => { localStorage.clear(); });

  it("stores and retrieves the JWT token", () => {
    setToken("test.jwt.token");
    expect(getToken()).toBe("test.jwt.token");
  });

  it("returns null when no token is stored", () => {
    expect(getToken()).toBeNull();
  });

  it("clears the token", () => {
    setToken("tok");
    clearToken();
    expect(getToken()).toBeNull();
  });

  it("stores and retrieves the user object", () => {
    const user = { id: 1, email: "a@b.com", name: "Player", avatar_url: null };
    setUser(user);
    expect(getUser()).toEqual(user);
  });
});
