import { SimulatedAdapter } from './simulated';
import type { PaymentAdapter } from './types';

const providers: Record<string, () => PaymentAdapter> = {
  simulated: () => new SimulatedAdapter(),
  // Fase 5 — descomentar e implementar após contrato/credenciais do fornecedor:
  // 'multicaixa-express': () => new MulticaixaExpressAdapter(),
  // 'referencia-bancaria': () => new ReferenciaBancariaAdapter(),
};

export function getPaymentAdapter(): PaymentAdapter {
  const name = (process.env.PAYMENT_PROVIDER ?? 'simulated').toLowerCase();
  const factory = providers[name];
  if (!factory) throw new Error(`Provedor de pagamento desconhecido: ${name}`);
  return factory();
}

export type {
  PaymentAdapter,
  PaymentEventEnvelope,
  PaymentInput,
  PaymentResult,
  ConfirmationResolution,
} from './types';
