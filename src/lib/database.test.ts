import { vi } from "vitest";
import mongoose from "mongoose";
import { connectToDatabase } from "./database";

vi.mock("mongoose", () => ({
  default: {
    connect: vi.fn(),
  },
}));

const mockConnect = vi.mocked(mongoose.connect);
const originalMongoUri = process.env.MONGODB_URI;

describe("connectToDatabase", () => {
  beforeEach(() => {
    mockConnect.mockReset();
    Reflect.deleteProperty(mongoose, "_cachedConnectionPromise");
    Reflect.deleteProperty(mongoose, "_cachedConnectionUri");
  });

  afterEach(() => {
    vi.restoreAllMocks();

    if (originalMongoUri === undefined) {
      delete process.env.MONGODB_URI;
    } else {
      process.env.MONGODB_URI = originalMongoUri;
    }
  });

  it("reports a missing MongoDB URI without attempting to connect", async () => {
    delete process.env.MONGODB_URI;

    await expect(connectToDatabase()).rejects.toThrow("MONGODB_URI is not configured");
    expect(mockConnect).not.toHaveBeenCalled();
  });

  it("shares the in-flight connection between concurrent callers", async () => {
    process.env.MONGODB_URI = "mongodb://localhost:27017/campusconnect";
    mockConnect.mockResolvedValue(mongoose);

    const [firstConnection, secondConnection] = await Promise.all([
      connectToDatabase(),
      connectToDatabase(),
    ]);

    expect(mockConnect).toHaveBeenCalledTimes(1);
    expect(firstConnection).toBe(secondConnection);
  });

  it("clears a failed connection attempt so a later call can retry", async () => {
    process.env.MONGODB_URI = "mongodb://localhost:27017/campusconnect";
    const connectionError = new Error("MongoDB unavailable");
    mockConnect
      .mockRejectedValueOnce(connectionError)
      .mockResolvedValueOnce(mongoose);

    await expect(connectToDatabase()).rejects.toBe(connectionError);
    await expect(connectToDatabase()).resolves.toBe(mongoose);

    expect(mockConnect).toHaveBeenCalledTimes(2);
  });
});
