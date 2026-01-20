import { Router, Request, Response } from 'express';
import { protect, optionalProtect } from '../middlewares/auth.middleware';
import * as courseController from '../controllers/client/course.controller';
import * as deckController from '../controllers/client/deck.controller';
import * as flashcardController from '../controllers/client/flashcard.controller';
import * as userController from '../controllers/client/user.controller';
import * as cartController from '../controllers/client/cart.controller';
import * as orderController from '../controllers/client/order.controller';
import * as socialController from '../controllers/client/social.controller';
import * as systemController from '../controllers/client/system.controller';

const router = Router();

/**
 * @swagger
 * tags:
 *   name: Client
 *   description: Client-facing API for students
 */

// --- Auth Protected Routes (User Profile) ---
/**
 * @swagger
 * /api/client/me:
 *   get:
 *     summary: Get current user profile
 *     tags: [Client]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: User profile retrieved
 *       401:
 *         description: Unauthorized
 *   put:
 *     summary: Update current user profile
 *     tags: [Client]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name: { type: string }
 *               bio: { type: string }
 *               avatar: { type: string }
 *     responses:
 *       200: { description: Profile updated }
 *   delete:
 *     summary: Request account deletion (GDPR)
 *     tags: [Client]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       204: { description: Account deleted }
 */
router.get('/me', protect, (req: Request, res: Response) => {
    res.status(200).json({
        status: 'success',
        data: {
            user: req.user,
        },
    });
});

router.put('/me', protect, userController.updateMe);
router.delete('/me', protect, userController.deleteMe);

/**
 * @swagger
 * /api/client/devices:
 *   get:
 *     summary: List active login sessions
 *     tags: [Client]
 *     security: [{ bearerAuth: [] }]
 */
router.get('/devices', protect, userController.getDevices);

/**
 * @swagger
 * /api/client/me/password:
 *   put:
 *     summary: Change password
 *     tags: [Client]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [oldPassword, newPassword]
 *             properties:
 *               oldPassword: { type: string }
 *               newPassword: { type: string }
 *     responses:
 *       200: { description: Password changed }
 */
router.put('/me/password', protect, userController.updatePassword);

/**
 * @swagger
 * /api/client/categories:
 *   get:
 *     summary: Get all course categories
 *     tags: [Client]
 *     responses:
 *       200: { description: List of categories }
 */
router.get('/categories', courseController.getCategories);

/**
 * @swagger
 * /api/client/courses:
 *   get:
 *     summary: Get all published courses
 *     tags: [Client]
 *     parameters:
 *       - in: query
 *         name: q
 *         schema: { type: string }
 *         description: Search keyword
 *       - in: query
 *         name: category
 *         schema: { type: string }
 *         description: Category ID
 *       - in: query
 *         name: level
 *         schema: { type: string, enum: [A1, A2, B1, B2] }
 *     responses:
 *       200:
 *         description: List of published courses
 */
router.get('/courses', courseController.getAllCourses);

/**
 * @swagger
 * /api/client/my-courses:
 *   get:
 *     summary: Get current user enrolled courses
 *     tags: [Client]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200: { description: List of enrolled courses }
 */
router.get('/my-courses', protect, courseController.getMyCourses);

/**
 * @swagger
 * /api/client/courses/{slug}:
 *   get:
 *     summary: Get course detail by slug
 *     tags: [Client]
 *     parameters:
 *       - in: path
 *         name: slug
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Course detail retrieved (videoUrls are hidden)
 *       404:
 *         description: Course not found
 */
router.get('/courses/:slug', optionalProtect, courseController.getCourseBySlug);

/**
 * @swagger
 * /api/client/lessons/{id}:
 *   get:
 *     summary: Get lesson detail (With enrollment check)
 *     tags: [Client]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200: { description: Lesson data including videoUrl }
 */
router.get('/lessons/:id', protect, courseController.getLesson);

/**
 * @swagger
 * /api/client/lessons/{id}/progress:
 *   post:
 *     summary: Update lesson progress
 *     tags: [Client]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               isCompleted: { type: boolean }
 *     responses:
 *       200: { description: Progress updated }
 */
router.post('/lessons/:id/progress', protect, courseController.updateLessonProgress);

// --- Flashcard & Deck Routes ---
/**
 * @swagger
 * /api/client/courses/{courseId}/decks:
 *   get:
 *     summary: Get decks associated with a course
 *     tags: [Client]
 *     parameters:
 *       - in: path
 *         name: courseId
 *         required: true
 *         schema: { type: string }
 */
router.get('/courses/:courseId/decks', deckController.getDecksByCourse);

/**
 * @swagger
 * /api/client/decks:
 *   get:
 *     summary: Get all public flashcard decks
 *     tags: [Client]
 *     responses:
 *       200:
 *         description: List of decks retrieved
 */
router.get('/decks', deckController.getAllDecks);

/**
 * @swagger
 * /api/client/decks/{id}:
 *   get:
 *     summary: Get deck detail
 *     tags: [Client]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Deck detail retrieved
 */
router.get('/decks/:id', deckController.getDeck);

// Review endpoints (Protected)
/**
 * @swagger
 * /api/client/decks/{id}/review:
 *   get:
 *     summary: Get cards due for review in a deck
 *     tags: [Client]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: List of cards for review retrieved
 */
router.get('/decks/:id/review', protect, flashcardController.getReviewCards);

/**
 * @swagger
 * /api/client/cards/{id}/result:
 *   post:
 *     summary: Submit card review result (SM-2)
 *     tags: [Client]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - quality
 *             properties:
 *               quality:
 *                 type: integer
 *                 minimum: 0
 *                 maximum: 5
 *                 description: Recall quality from 0 (forgot) to 5 (perfect)
 *     responses:
 *       200:
 *         description: Review recorded successfully
 */
// --- Cart & Order Routes ---
/**
 * @swagger
 * /api/client/cart:
 *   get:
 *     summary: Get user cart
 *     tags: [Client]
 *     security: [{ bearerAuth: [] }]
 *   post:
 *     summary: Add course to cart
 *     tags: [Client]
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { type: object, properties: { courseId: { type: string } } }
 */
router.get('/cart', protect, cartController.getCart);
router.post('/cart', protect, cartController.addToCart);

/**
 * @swagger
 * /api/client/cart/{courseId}:
 *   delete:
 *     summary: Remove item from cart
 *     tags: [Client]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: courseId
 *         required: true
 *         schema: { type: string }
 */
router.delete('/cart/:courseId', protect, cartController.removeFromCart);

/**
 * @swagger
 * /api/client/orders:
 *   get:
 *     summary: Get order history
 *     tags: [Client]
 *     security: [{ bearerAuth: [] }]
 *   post:
 *     summary: Create order from cart
 *     tags: [Client]
 *     security: [{ bearerAuth: [] }]
 */
router.get('/orders', protect, orderController.getMyOrders);
router.post('/orders', protect, orderController.createOrder);

/**
 * @swagger
 * /api/client/orders/check-status:
 *   post:
 *     summary: Check order status after redirect
 *     tags: [Client]
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { type: object, properties: { orderId: { type: string } } }
 */
router.post('/orders/check-status', protect, orderController.checkOrderStatus);

/**
 * @swagger
 * /api/client/payment/create-url:
 *   post:
 *     summary: Create payment URL
 *     tags: [Client]
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [orderId, method]
 *             properties:
 *               orderId: { type: string }
 *               method: { type: string, enum: [vnpay, momo] }
 */
router.post('/payment/create-url', protect, orderController.createPaymentUrl);

// --- Social & Interaction ---

/**
 * @swagger
 * /api/client/courses/{courseId}/reviews:
 *   get:
 *     summary: Get course reviews
 *     tags: [Client]
 *   post:
 *     summary: Add course review
 *     tags: [Client]
 *     security: [{ bearerAuth: [] }]
 */
router.get('/courses/:courseId/reviews', socialController.getCourseReviews);
router.post('/courses/:courseId/reviews', protect, socialController.addCourseReview);

/**
 * @swagger
 * /api/client/lessons/{lessonId}/comments:
 *   get:
 *     summary: Get lesson comments
 *     tags: [Client]
 *   post:
 *     summary: Add lesson comment
 *     tags: [Client]
 *     security: [{ bearerAuth: [] }]
 */
router.get('/lessons/:lessonId/comments', socialController.getLessonComments);
router.post('/lessons/:lessonId/comments', protect, socialController.addLessonComment);

/**
 * @swagger
 * /api/client/certificates/{courseId}:
 *   get:
 *     summary: Download course certificate
 *     tags: [Client]
 *     security: [{ bearerAuth: [] }]
 */
router.get('/certificates/:courseId', protect, courseController.getCertificate);

/**
 * @swagger
 * /api/client/tts:
 *   post:
 *     summary: Text-to-Speech (Mock)
 *     tags: [Client]
 *     requestBody:
 *       content:
 *         application/json:
 *           schema: { type: object, properties: { text: { type: string } } }
 */
router.post('/tts', (_req: Request, res: Response) => {
    res.status(200).json({ status: 'success', message: 'TTS audio generated (Mock)', audioUrl: 'http://mock-audio.com/de.mp3' });
});

// --- System & Utilities ---

/**
 * @swagger
 * /api/client/cart/apply-coupon:
 *   post:
 *     summary: Apply discount coupon
 *     tags: [Client]
 *     security: [{ bearerAuth: [] }]
 */
router.post('/cart/apply-coupon', protect, systemController.applyCoupon);

/**
 * @swagger
 * /api/client/contact:
 *   post:
 *     summary: Submit contact form
 *     tags: [Client]
 */
router.post('/contact', systemController.submitContact);

/**
 * @swagger
 * /api/client/banners:
 *   get:
 *     summary: Get homepage banners
 *     tags: [Client]
 */
router.get('/banners', systemController.getBanners);

/**
 * @swagger
 * /api/client/search:
 *   get:
 *     summary: Search courses
 *     tags: [Client]
 *     parameters:
 *       - in: query
 *         name: q
 *         schema: { type: string }
 */
router.get('/search', courseController.getAllCourses);

router.get('/pages/:slug', systemController.getPage);

export default router;
