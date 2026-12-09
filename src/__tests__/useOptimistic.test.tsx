import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
type ApiResult = { ok: boolean; message: string };
import { useOptimistic } from "../index.js";

const ok: ApiResult = { ok: true, message: "" };
const failed: ApiResult = { ok: false, message: "Nein" };

describe("useOptimistic", () => {
  it("lets a removal leave at once and keeps it gone after success", async () => {
    const { result } = renderHook(() => useOptimistic());
    let release: (value: ApiResult) => void = () => undefined;
    let pending!: Promise<ApiResult | null>;
    act(() => {
      pending = result.current.run(
        () => new Promise<ApiResult>((resolve) => (release = resolve)),
        true,
      );
    });
    expect(result.current.props.className).toBe("is-leaving");
    expect(result.current.props.style).toHaveProperty("--leave-height");
    await act(async () => {
      release(ok);
      await pending;
    });
    expect(result.current.props.className).toBe("is-leaving");
  });

  it.each([
    ["ok: false", () => Promise.resolve(failed)],
    ["null", () => Promise.resolve(null)],
  ])(
    "rolls back with a red flash on %s, and the flash ends with its animation",
    async (_name, request) => {
      const { result } = renderHook(() => useOptimistic());
      await act(async () => {
        await result.current.run(request, true);
      });
      expect(result.current.props.className).toBe("is-rollback");
      act(() => result.current.props.onAnimationEnd());
      expect(result.current.props.className).toBe("");
    },
  );

  it("rolls back and rethrows when the request throws", async () => {
    const { result } = renderHook(() => useOptimistic());
    await act(async () => {
      await expect(
        result.current.run(() => Promise.reject(new Error("offline")), true),
      ).rejects.toThrow("offline");
    });
    expect(result.current.props.className).toBe("is-rollback");
  });

  it("does not move on success without leave, and ignores animation ends while leaving", async () => {
    const { result } = renderHook(() => useOptimistic());
    await act(async () => {
      await result.current.run(() => Promise.resolve(ok));
    });
    expect(result.current.props.className).toBe("");
    expect(result.current.props.style).toBeUndefined();
    act(() => {
      void result.current.run(() => new Promise<ApiResult>(() => undefined), true);
    });
    act(() => result.current.props.onAnimationEnd());
    expect(result.current.props.className).toBe("is-leaving");
  });

  it("does not touch state after unmount", async () => {
    const { result, unmount } = renderHook(() => useOptimistic());
    let pending!: Promise<ApiResult | null>;
    act(() => {
      pending = result.current.run(
        () => new Promise<ApiResult>((resolve) => setTimeout(() => resolve(failed), 0)),
        true,
      );
    });
    unmount();
    await expect(pending).resolves.toEqual(failed);
  });
});
