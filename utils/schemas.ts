import { z } from 'zod';

export const BillsPaymentRequestSchema = z.object({
  biller: z.string().min(2),
  accountNumber: z.string().min(3),
  amount: z.number().positive(),
  wallet: z.enum(['gcash', 'maya']).optional(),
});

export type BillsPaymentRequest = z.infer<typeof BillsPaymentRequestSchema>;

export const BillsPaymentResponseSchema = z.object({
  transactionId: z.string(),
  biller: z.string(),
  accountNumber: z.string(),
  amount: z.number(),
});
export type BillsPaymentResponse = z.infer<typeof BillsPaymentResponseSchema>;

export const CashInRequestSchema = z.object({
  wallet: z.enum(['gcash', 'maya']),
  recipient: z.string().regex(/^09\d{9}$/),
  amount: z.number().positive(),
  method: z.enum(['bills', 'bank', 'otc', 'card']).optional(),
});
export type CashInRequest = z.infer<typeof CashInRequestSchema>;

export const CashInResponseSchema = z.object({
  transactionId: z.string(),
  wallet: z.enum(['gcash', 'maya']),
  recipient: z.string(),
  amount: z.number(),
  method: z.string().optional(),
});
export type CashInResponse = z.infer<typeof CashInResponseSchema>;
