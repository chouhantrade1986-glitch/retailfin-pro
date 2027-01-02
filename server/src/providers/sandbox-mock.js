/**
 * @implements {import("./contracts.js").OTPProvider}
 */
export class SandboxOTPProvider {
  constructor() {
    this.mode = "sandbox-mock";
  }

  async requestOtp({ mobile, purpose }) {
    return {
      challengeId: `OTP-${mobile.slice(-4)}-${purpose.slice(0, 3).toUpperCase()}`,
      expiresAt: new Date(Date.now() + 5 * 60 * 1000).toISOString(),
    };
  }

  async verifyOtp({ otp }) {
    return { verified: /^\d{6}$/.test(otp) };
  }
}

/**
 * @implements {import("./contracts.js").PayoutProvider}
 */
export class SandboxPayoutProvider {
  constructor() {
    this.mode = "sandbox-mock";
  }

  async submitPayout({ amount, mode, idempotencyKey }) {
    return {
      providerRef: `SBX-${mode}-${idempotencyKey.slice(-8).toUpperCase()}`,
      status: amount > 0 ? "Pending" : "Failed",
    };
  }
}

/**
 * @implements {import("./contracts.js").RDServiceContract}
 */
export class SandboxRDService {
  constructor() {
    this.mode = "sandbox-mock";
  }

  async capture({ sessionId, operation }) {
    return {
      sessionId,
      status: operation ? "Captured" : "Failed",
      maskedIdentity: "[Aadhaar Redacted]",
    };
  }
}
