/* Generated from shared/step.schema.json by npm run gen:types. Do not edit. */

export type StepMessage = StepRequest | StepResponse;
export type ActionType = "click" | "type" | "select" | "scroll" | "navigate" | "wait" | "done" | "ask_user";
/**
 * [x, y, w, h] in screenshot pixels
 *
 * @minItems 4
 * @maxItems 4
 */
export type BBox = [number, number, number, number];
export type PiiType =
  | "PERSON"
  | "EMAIL"
  | "PHONE"
  | "AADHAAR"
  | "PAN"
  | "CARD"
  | "CVV"
  | "CARD_EXPIRY"
  | "IFSC"
  | "UPI"
  | "BANK_ACCOUNT"
  | "IP"
  | "DOB"
  | "ADDRESS"
  | "PINCODE"
  | "PASSWORD"
  | "OTP"
  | "FACE"
  | "OTHER";
export type VaultKey =
  | "VAULT.NAME"
  | "VAULT.EMAIL"
  | "VAULT.PHONE"
  | "VAULT.DOB"
  | "VAULT.ADDRESS"
  | "VAULT.PINCODE"
  | "VAULT.PAN"
  | "VAULT.AADHAAR";

export interface StepRequest {
  session_id: string;
  goal: string;
  step: number;
  /**
   * @maxItems 25
   */
  history: HistoryEntry[];
  page: Page;
  /**
   * @maxItems 400
   */
  elements: ElementOut[];
  /**
   * @maxItems 500
   */
  redactions: Redaction[];
  /**
   * @maxItems 8
   */
  vault_keys:
    | []
    | [VaultKey]
    | [VaultKey, VaultKey]
    | [VaultKey, VaultKey, VaultKey]
    | [VaultKey, VaultKey, VaultKey, VaultKey]
    | [VaultKey, VaultKey, VaultKey, VaultKey, VaultKey]
    | [VaultKey, VaultKey, VaultKey, VaultKey, VaultKey, VaultKey]
    | [VaultKey, VaultKey, VaultKey, VaultKey, VaultKey, VaultKey, VaultKey]
    | [VaultKey, VaultKey, VaultKey, VaultKey, VaultKey, VaultKey, VaultKey, VaultKey];
  screenshot_jpeg_b64: string;
}
export interface HistoryEntry {
  action: Action;
  result: string;
}
export interface Action {
  type: ActionType;
  element_id?: string;
  text?: string;
  direction?: "up" | "down";
  url?: string;
  message?: string;
}
export interface Page {
  url_origin: string;
  title: string;
  /**
   * @minItems 2
   * @maxItems 2
   */
  viewport: [number, number];
}
export interface ElementOut {
  id: string;
  role: string;
  label: string;
  text: string;
  bbox: BBox;
  sensitive: boolean;
  editable: boolean;
}
export interface Redaction {
  token: string;
  type: PiiType;
  bbox: BBox;
  source: "dom" | "ocr" | "face";
}
export interface StepResponse {
  action: Action;
  reasoning?: string;
  confidence?: number;
}
