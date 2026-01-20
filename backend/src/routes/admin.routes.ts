import { Router } from 'express';
import * as courseController from '../controllers/admin/course.controller';
import * as flashcardController from '../controllers/admin/flashcard.controller';
import * as categoryController from '../controllers/admin/category.controller';
import * as adminController from '../controllers/admin/admin.controller';
import * as couponController from '../controllers/admin/coupon.controller';
import * as cmsController from '../controllers/admin/cms.controller';
import * as uploadController from '../controllers/admin/upload.controller';
import { protect, restrictTo } from '../middlewares/auth.middleware';

const router = Router();

/**
 * @swagger
 * tags:
 *   name: Admin
 *   description: Administrative API for course and content management
 */

// All routes here are protected and restricted to admin/instructor
router.use(protect);
router.use(restrictTo('admin', 'instructor'));

// --- Stats ---
/**
 * @swagger
 * /api/admin/stats/overview:
 *   get:
 *     summary: Get overall statistics for admin dashboard
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Overview statistics retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 totalUsers: { type: number }
 *                 totalCourses: { type: number }
 *                 totalOrders: { type: number }
 *                 totalRevenue: { type: number }
 *                 recentOrders: { type: array, items: { type: object } }
 *                 # Add more stats properties as needed
 */
router.get('/stats/overview', adminController.getStatsOverview);

/**
 * @swagger
 * /api/admin/stats/revenue:
 *   get:
 *     summary: Get revenue statistics
 *     tags: [Admin]
 *     security: [{ bearerAuth: [] }]
 */
router.get('/stats/revenue', adminController.getRevenueStats);

/**
 * @swagger
 * /api/admin/stats/top-courses:
 *   get:
 *     summary: Get top selling courses
 *     tags: [Admin]
 *     security: [{ bearerAuth: [] }]
 */
router.get('/stats/top-courses', adminController.getTopCourses);

// --- Category CRUD ---
/**
 * @swagger
 * /api/admin/categories:
 *   get:
 *     summary: List all categories (Admin)
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of all categories
 *   post:
 *     summary: Create a new category
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name]
 *             properties:
 *               name: { type: string }
 *               description: { type: string }
 *     responses:
 *       201:
 *         description: Category created
 */
router.get('/categories', categoryController.getAllCategories);
router.post('/categories', categoryController.createCategory);

/**
 * @swagger
 * /api/admin/categories/{id}:
 *   put:
 *     summary: Update category
 *     tags: [Admin]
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
 *               name: { type: string }
 *               description: { type: string }
 *     responses:
 *       200: { description: Category updated }
 *   delete:
 *     summary: Delete category
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       204: { description: Category deleted }
 */
router.put('/categories/:id', categoryController.updateCategory);
router.delete('/categories/:id', categoryController.deleteCategory);

// --- Coupon Management ---
/**
 * @swagger
 * /api/admin/coupons:
 *   get:
 *     summary: List all coupons
 *     tags: [Admin]
 *     security: [{ bearerAuth: [] }]
 *   post:
 *     summary: Create a new coupon
 *     tags: [Admin]
 *     security: [{ bearerAuth: [] }]
 */
router.get('/coupons', couponController.getAllCoupons);
router.post('/coupons', couponController.createCoupon);

/**
 * @swagger
 * /api/admin/coupons/{id}:
 *   put:
 *     summary: Update coupon
 *     tags: [Admin]
 *     security: [{ bearerAuth: [] }]
 *   delete:
 *     summary: Delete coupon
 *     tags: [Admin]
 *     security: [{ bearerAuth: [] }]
 */
router.put('/coupons/:id', couponController.updateCoupon);
router.delete('/coupons/:id', couponController.deleteCoupon);

// --- Course CRUD ---
/**
 * @swagger
 * /api/admin/courses:
 *   get:
 *     summary: List all courses (Admin)
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of all courses
 *   post:
 *     summary: Create a new course
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [title, description, thumbnail, level]
 *             properties:
 *               title: { type: string }
 *               description: { type: string }
 *               thumbnail: { type: string }
 *               price: { type: number }
 *               originalPrice: { type: number }
 *               level: { type: string, enum: [A1, A2, B1, B2] }
 *     responses:
 *       201:
 *         description: Course created
 */
router.get('/courses', courseController.getAllCourses);
router.post('/courses', courseController.createCourse);

/**
 * @swagger
 * /api/admin/courses/{id}:
 *   get:
 *     summary: Get course detail (Admin)
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200: { description: Course detail }
 *   put:
 *     summary: Update course
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200: { description: Course updated }
 *   delete:
 *     summary: Delete course
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       204: { description: Course deleted }
 */
router.get('/courses/:id', courseController.getCourse);
router.put('/courses/:id', courseController.updateCourse);
router.delete('/courses/:id', courseController.deleteCourse);

// Section & Lesson Management
/**
 * @swagger
 * /api/admin/courses/{courseId}/sections:
 *   post:
 *     summary: Add section to course
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: courseId
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [title]
 *             properties:
 *               title: { type: string }
 *     responses:
 *       200: { description: Section added }
 */
router.post('/courses/:courseId/sections', courseController.addSection);

/**
 * @swagger
 * /api/admin/courses/{courseId}/sections/{sectionId}/lessons:
 *   post:
 *     summary: Add lesson to section
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: courseId
 *         required: true
 *         schema: { type: string }
 *       - in: path
 *         name: sectionId
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [title, type]
 *             properties:
 *               title: { type: string }
 *               type: { type: string, enum: [video, quiz, text] }
 *               videoUrl: { type: string }
 *               duration: { type: number }
 *               isPreview: { type: boolean }
 *               content: { type: string }
 *     responses:
 *       200: { description: Lesson added }
 */
router.post('/courses/:courseId/sections/:sectionId/lessons', courseController.addLesson);

// --- Flashcard & Deck CRUD ---
/**
 * @swagger
 * /api/admin/decks:
 *   post:
 *     summary: Create a new deck
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [title, level]
 *             properties:
 *               title: { type: string }
 *               description: { type: string }
 *               thumbnail: { type: string }
 *               level: { type: string, enum: [A1, A2, B1, B2] }
 *               isPublic: { type: boolean }
 *     responses:
 *       201: { description: Deck created }
 */
router.get('/decks', flashcardController.getAllDecks);
router.post('/decks', flashcardController.createDeck);
router.put('/decks/:id', flashcardController.updateDeck);
router.delete('/decks/:id', flashcardController.deleteDeck);

/**
 * @swagger
 * /api/admin/decks/{deckId}/cards:
 *   get:
 *     summary: Get cards by deck ID
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: deckId
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: List of cards in the deck
 *   post:
 *     summary: Add card to deck
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: deckId
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [front, back]
 *             properties:
 *               front: { type: string }
 *               back: { type: string }
 *               example: { type: string }
 *               image: { type: string }
 *               audio: { type: string }
 *     responses:
 *       201: { description: Card added }
 */
router.post('/decks/:deckId/cards', flashcardController.createCard);
router.put('/cards/:id', flashcardController.updateCard);
// --- User & Order Management ---
/**
 * @swagger
 * /api/admin/users:
 *   get:
 *     summary: List all users
 *     tags: [Admin]
 *     security: [{ bearerAuth: [] }]
 */
router.get('/users', adminController.getAllUsers);

/**
 * @swagger
 * /api/admin/users/{id}:
 *   get:
 *     summary: Get user detail
 *     tags: [Admin]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 */
router.get('/users/:id', adminController.getUser);

/**
 * @swagger
 * /api/admin/users/{id}/status:
 *   put:
 *     summary: Update user status (verify/ban)
 *     tags: [Admin]
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       content:
 *         application/json:
 *           schema: { type: object, properties: { isVerified: { type: boolean } } }
 */
router.put('/users/:id/status', adminController.updateUserStatus);

/**
 * @swagger
 * /api/admin/orders:
 *   get:
 *     summary: List all orders
 *     tags: [Admin]
 *     security: [{ bearerAuth: [] }]
 */
router.get('/orders', adminController.getAllOrders);

/**
 * @swagger
 * /api/admin/orders/{id}/status:
 *   put:
 *     summary: Update order status
 *     tags: [Admin]
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       content:
 *         application/json:
 *           schema: { type: object, properties: { status: { type: string, enum: [pending, success, failed, cancelled] } } }
 */
router.put('/orders/:id/status', adminController.updateOrderStatus);

// --- CMS & Media ---
/**
 * @swagger
 * /api/admin/pages/{slug}:
 *   put:
 *     summary: Update static page content
 *     tags: [Admin]
 *     security: [{ bearerAuth: [] }]
 */
router.put('/pages/:slug', cmsController.updatePageContent);

/**
 * @swagger
 * /api/admin/banners:
 *   get:
 *     summary: Get all banners
 *     tags: [Admin]
 *   post:
 *     summary: Create banner
 *     tags: [Admin]
 *     security: [{ bearerAuth: [] }]
 */
router.get('/banners', cmsController.getAllBanners);
router.post('/banners', cmsController.createBanner);

/**
 * @swagger
 * /api/admin/upload/presign:
 *   get:
 *     summary: Get presigned upload URL
 *     tags: [Admin]
 *     security: [{ bearerAuth: [] }]
 */
router.get('/upload/presign', uploadController.getPresignedUrl);

// --- Settings ---
/**
 * @swagger
 * /api/admin/settings:
 *   get:
 *     summary: Get all system settings
 *     tags: [Admin]
 *     security: [{ bearerAuth: [] }]
 *   put:
 *     summary: Update system settings
 *     tags: [Admin]
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       content:
 *         application/json:
 *           schema: { type: object, properties: { settings: { type: object } } }
 */
router.get('/settings', cmsController.getSettings);
router.put('/settings', cmsController.updateSettings);

/**
 * @swagger
 * /api/admin/decks/{deckId}/cards/import:
 *   post:
 *     summary: Import cards from Excel/CSV
 *     tags: [Admin]
 *     security: [{ bearerAuth: [] }]
 */
router.post('/decks/:deckId/cards/import', flashcardController.importCards);

/**
 * @swagger
 * /api/admin/users/{id}/reset-pass:
 *   put:
 *     summary: Manual password reset by Admin
 *     tags: [Admin]
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       content:
 *         application/json:
 *           schema: { type: object, properties: { newPassword: { type: string } } }
 */
router.put('/users/:id/reset-pass', adminController.resetUserPassword);

export default router;
