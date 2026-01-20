import { Router } from 'express';
import * as orderController from '../controllers/client/order.controller';

const router = Router();

/**
 * @swagger
 * /api/payment/ipn/{gateway}:
 *   post:
 *     summary: Payment IPN/Webhook for gateways (VNPay, Momo)
 *     tags: [Payment]
 *     parameters:
 *       - in: path
 *         name: gateway
 *         required: true
 *         schema: { type: string, enum: [vnpay, momo] }
 */
router.post('/ipn/:gateway', orderController.handlePaymentWebhook);

export default router;
