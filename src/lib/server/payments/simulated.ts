import crypto from 'crypto';
import type {
  ConfirmationResolution,
  PaymentAdapter,
  PaymentEventEnvelope,
  PaymentInput,
  PaymentResult,
} from './types';

/**
 * Adaptador de teste: nunca cobra dinheiro real. Mantém o contrato de
 * `PaymentAdapter` para que a integração real (Fase 5) troque apenas o provider.
 */
export class SimulatedAdapter implements PaymentAdapter {
  readonly provider = 'simulated';

  async createPayment(input: PaymentInput): Promise<PaymentResult> {
    const reference = `MUX-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
    return {
      providerPaymentId: `sim_${input.bookingId}`,
      reference,
    };
  }

  async verifyWebhook(_headers: Headers, rawBody: string): Promise<PaymentEventEnvelope> {
    let data: Record<string, unknown>;
    try {
      data = JSON.parse(rawBody) as Record<string, unknown>;
    } catch {
      throw new Error('Corpo do webhook inválido.');
    }
    const eventId = typeof data.eventId === 'string' ? data.eventId : '';
    const type = typeof data.type === 'string' ? data.type : '';
    if (!eventId || !type) throw new Error('Evento de webhook inválido.');
    return {
      eventId,
      type,
      bookingId: typeof data.bookingId === 'string' ? data.bookingId : undefined,
      payload: data,
    };
  }

  async resolveConfirmation(event: PaymentEventEnvelope): Promise<ConfirmationResolution | null> {
    if (event.type !== 'payment.succeeded' || !event.bookingId) return null;
    const payload = (event.payload ?? {}) as { reference?: unknown };
    return {
      bookingId: event.bookingId,
      confirmed: true,
      externalRef: typeof payload.reference === 'string' ? payload.reference : undefined,
    };
  }
}
