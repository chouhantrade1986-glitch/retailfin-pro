import { SandboxOTPProvider, SandboxPayoutProvider, SandboxRDService } from "./sandbox-mock.js";

export function createProviderRegistry(mode = process.env.PROVIDER_MODE || "sandbox-mock") {
  if (mode !== "sandbox-mock") {
    throw new Error(`Unsupported provider mode: ${mode}`);
  }
  return {
    mode,
    otp: new SandboxOTPProvider(),
    payout: new SandboxPayoutProvider(),
    rd: new SandboxRDService(),
  };
}
