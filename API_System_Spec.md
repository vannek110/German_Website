# SYSTEM SPECIFICATION: GERMAN LEARNING LMS & FLASHCARD PLATFORM
# DATE: 2026-01-19
# TECH STACK: Node.js, Express, MongoDB, TypeScript
# AUTH STRATEGY: JWT (Access Token + Refresh Token)

================================================================================
PART 1: CLIENT API (PREFIX: /api/client)
================================================================================

[GROUP: AUTHENTICATION]
1.  POST   /api/auth/register            | Body: { email, password, name }
2.  POST   /api/auth/verify-email        | Body: { token }
3.  POST   /api/auth/login               | Body: { email, password } -> Res: { accessToken, refreshToken, user }
4.  POST   /api/auth/refresh-token       | Body: { refreshToken } -> Res: { accessToken }
5.  POST   /api/auth/forgot-password     | Body: { email }
6.  POST   /api/auth/reset-password      | Body: { token, newPassword }
7.  POST   /api/auth/logout              | Header: Bearer Token

[GROUP: USER PROFILE]
8.  GET    /api/client/me                | Get current user info, coins, streak
9.  PUT    /api/client/me                | Body: { name, bio, avatar }
10. PUT    /api/client/me/password       | Body: { oldPassword, newPassword }
11. GET    /api/client/my-courses        | Get list of enrolled courses (with progress %)
12. GET    /api/client/certificates/{courseId} | [NEW] Download PDF certificate if progress == 100%
13. GET    /api/client/devices           | List active login sessions
14. DELETE /api/client/me                | Request account deletion (GDPR)

[GROUP: PUBLIC COURSE DATA]
15. GET    /api/client/categories        | List all categories
16. GET    /api/client/courses           | Query: ?page=1&sort=newest&level=A1
17. GET    /api/client/courses/{slug}    | Get course detail. NOTE: Do NOT return videoUrl here. Only syllabus structure.
18. GET    /api/client/search            | Query: ?q=keyword
19. GET    /api/client/courses/{id}/reviews | Get public reviews

[GROUP: LEARNING (ENROLLED USERS)]
20. GET    /api/client/lessons/{id}      
    | Logic: 
    | - If lesson.isPreview == true: Return videoUrl (Public)
    | - If lesson.isPreview == false: Check Enrollment. If valid, return videoUrl. Else 403.
    
21. POST   /api/client/lessons/{id}/progress 
    | Body: { isCompleted: true, lastPosition: 120 (seconds) }
    | Logic: Update Enrollment progress. Unlock next lesson.

22. POST   /api/client/tts               | [NEW] Text-to-Speech service.
    | Body: { text: "Guten Tag", voiceId: "de-DE-Neural2-A" } 
    | Res: Audio Stream or binary

23. GET    /api/client/lessons/{id}/comments  | Get comments
24. POST   /api/client/lessons/{id}/comments  | Body: { content, parentId }
25. POST   /api/client/courses/{id}/reviews   | Body: { rating: 1-5, content }

[GROUP: FLASHCARD & SPACED REPETITION]
26. GET    /api/client/courses/{id}/decks     | List decks associated with a course
27. GET    /api/client/decks/{id}/review      
    | [IMPORTANT] Logic: Fetch cards where 'nextReviewDate' <= NOW.
    | Res: Array of Card objects (Front/Back)

28. POST   /api/client/cards/{id}/result      
    | [IMPORTANT] Logic: Spaced Repetition Algorithm (SM-2)
    | Body: { quality: 0-5 } (0: Blackout, 3: Pass, 5: Perfect)
    | Server Action: Calculate new 'interval', 'easeFactor', set 'nextReviewDate'.

[GROUP: CART & ORDER]
29. GET    /api/client/cart                   | Get cart items
30. POST   /api/client/cart                   | Body: { courseId }
31. DELETE /api/client/cart/{itemId}          | Remove item
32. POST   /api/client/cart/apply-coupon      | Body: { code }
33. POST   /api/client/orders                 | Checkout. Create 'Pending' Order. Res: { orderId }
34. GET    /api/client/orders                 | Order history

[GROUP: PAYMENT]
35. POST   /api/client/payment/create-url     | Body: { orderId, method: 'vnpay'|'momo' } -> Res: { paymentUrl }
36. GET/POST /api/payment/ipn/{gateway}       | Webhook. Verify signature -> Update Order Status -> Create Enrollment.
37. POST   /api/client/orders/check-status    | [NEW] Check if order is successful (used after redirect).

[GROUP: SYSTEM]
38. POST   /api/client/contact                | Submit contact form
39. GET    /api/client/pages/{slug}           | Get static page content (About, Policy)

================================================================================
PART 2: ADMIN API (PREFIX: /api/admin) - REQUIRES ROLE='ADMIN'
================================================================================

[GROUP: DASHBOARD]
40. GET    /api/admin/stats/overview          | Summary: Revenue, New Users, Active Learners
41. GET    /api/admin/stats/revenue           | Chart data
42. GET    /api/admin/stats/top-courses       | Bestsellers

[GROUP: COURSE MANAGEMENT]
43. GET    /api/admin/categories              | List categories
44. POST   /api/admin/categories              | Create category
45. PUT    /api/admin/categories/{id}         | Update category
46. DELETE /api/admin/categories/{id}         | Delete category
47. GET    /api/admin/courses                 | List all courses (with filters)
48. POST   /api/admin/courses                 | Create course draft
49. PUT    /api/admin/courses/{id}            | Update course metadata
50. DELETE /api/admin/courses/{id}            | Soft delete course

[GROUP: CONTENT MANAGEMENT (CURRICULUM)]
51. POST   /api/admin/sections                | Body: { courseId, title, order }
52. PUT    /api/admin/sections/{id}           | Update section
53. DELETE /api/admin/sections/{id}           | Delete section
54. POST   /api/admin/lessons                 | Body: { sectionId, title, type, videoId }
55. PUT    /api/admin/lessons/{id}            | Update lesson
56. DELETE /api/admin/lessons/{id}            | Delete lesson

[GROUP: MEDIA & UPLOAD]
57. GET    /api/admin/upload/presign          | [NEW] Get Presigned URL (S3/GCS) to upload large Video/File directly from client.
58. POST   /api/admin/upload/file             | Direct upload for small files (Images/Avatars)
59. GET    /api/admin/media                   | [NEW] Browse uploaded library

[GROUP: FLASHCARD MANAGEMENT]
60. GET    /api/admin/decks                   | List all decks
61. POST   /api/admin/decks                   | Create deck
62. PUT    /api/admin/decks/{id}              | Update deck
63. DELETE /api/admin/decks/{id}              | Delete deck
64. POST   /api/admin/cards                   | Create card in deck
65. PUT    /api/admin/cards/{id}              | Update card
66. DELETE /api/admin/cards/{id}              | Delete card
67. POST   /api/admin/cards/import            | Import from Excel/CSV. Process in background.

[GROUP: USER & ORDER MANAGEMENT]
68. GET    /api/admin/users                   | List users
69. GET    /api/admin/users/{id}              | User detail
70. PUT    /api/admin/users/{id}/status       | Ban/Active
71. PUT    /api/admin/users/{id}/reset-pass   | Manual password reset
72. GET    /api/admin/orders                  | List orders
73. PUT    /api/admin/orders/{id}/status      | Manual approval (if needed)

[GROUP: MARKETING & CMS]
74. GET    /api/admin/coupons                 | List coupons
75. POST   /api/admin/coupons                 | Create coupon
76. PUT    /api/admin/coupons/{id}            | Update coupon
77. DELETE /api/admin/coupons/{id}            | Delete coupon
78. GET    /api/admin/banners                 | Get homepage banners
79. POST   /api/admin/banners                 | Update banners
80. GET    /api/admin/reviews                 | List pending reviews
81. PUT    /api/admin/reviews/{id}/status     | Approve/Hide
82. PUT    /api/admin/pages/{slug}            | Update static page content
83. PUT    /api/admin/settings                | System config (SEO, Logo, Social Links)

================================================================================
END OF SPECIFICATION
