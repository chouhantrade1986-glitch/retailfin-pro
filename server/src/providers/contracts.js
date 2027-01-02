/**
 * @typedef {"sandbox-mock" | "licensed"} ProviderMode
 */

/**
 * @typedef {object} OTPRequest
 * @property {string} mobile
 * @property {"login" | "transaction"} purpose
 */

/**
 * @typedef {object} OTPVerification
 * @property {string} challengeId
 * @property {string} otp
 */

/**
 * @typedef {object} PayoutRequest
 * @property {number} amount
 * @property {string} bankAccountLast4
 * @property {"IMPS" | "NEFT"} mode
 * @property {string} idempotencyKey
 */

/**
 * @typedef {object} RDScanRequest
 * @property {string} bank
 * @property {"Cash Withdrawal" | "Balance Enquiry" | "Mini Statement"} operation
 * @property {string} sessionId
 */

/**
 * @typedef {object} OTPProvider
 * @property {string} mode
 * @property {(request: OTPRequest) => Promise<{challengeId: string, expiresAt: string}>} requestOtp
 * @property {(request: OTPVerification) => Promise<{verified: boolean}>} verifyOtp
 */

/**
 * @typedef {object} PayoutProvider
 * @property {string} mode
 * @property {(request: PayoutRequest) => Promise<{providerRef: string, status: "Pending" | "Success" | "Failed"}>} submitPayout
 */

/**
 * @typedef {object} RDServiceContract
 * @property {string} mode
 * @property {(request: RDScanRequest) => Promise<{sessionId: string, status: "Ready" | "Captured" | "Failed", maskedIdentity: string}>} capture
 */

export {};
