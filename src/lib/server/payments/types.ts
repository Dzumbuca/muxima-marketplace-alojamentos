export interface PaymentInput {
  bookingId: string;
  listingId: string;
  /** Total em Kwanzas (inteiro). */
  amountKz: number;
  /** Método escolhido pelo hóspede (rótulo ou id). */
  method: string;
}

export interface PaymentResult {
  providerPaymentId: string;
  reference: string;
  redirectUrl?: string;
}

/** Evento normalizado recebido via webhook, após validação de assinatura. */
export interface PaymentEventEnvelope {
  eventId: string;
  type: string;
  bookingId?: string;
  payload: unknown;
}

export interface ConfirmationResolution {
  bookingId: string;
  confirmed: boolean;
  externalRef?: string;
}

export interface PaymentAdapter {
  readonly provider: string;
  createPayment(input: PaymentInput): Promise<PaymentResult>;
  verifyWebhook(headers: Headers, rawBody: string): Promise<PaymentEventEnvelope>;
  resolveConfirmation(event: PaymentEventEnvelope): Promise<ConfirmationResolution | null>;
}
