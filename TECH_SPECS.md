

# TÀI LIỆU THIẾT KẾ KỸ THUẬT: WEB HỌC TIẾNG ĐỨC (LMS + FLASHCARDS)
**Ngày tạo:** 19/01/2026
**Tech Stack:** React (TypeScript), Node.js (Express), MongoDB, TypeScript.

---

## I. TỔNG QUAN TÀI NGUYÊN THAM KHẢO
Dựa trên phân tích các dự án Open Source:
1.  **LMS Core:** Tham khảo từ *LMS Learn* & *Udemy Clone* (Quản lý khóa học, Bài học, Video).
2.  **Flashcard Engine:** Tham khảo từ *Master Flashcards* & *Express MongoDB Flashcards API* (Thuật toán Spaced Repetition).
3.  **Frontend:** Tham khảo *Next.js Math Course* (UI/UX).

---

## II. CẤU TRÚC DATABASE (MONGODB SCHEMAS)

### 1. Phân hệ Người dùng (User & Auth)
Quản lý thông tin đăng nhập, phân quyền và gamification cơ bản.

```typescript
// models/User.ts
interface IUser {
  _id: ObjectId;
  name: string;
  email: string;       // Unique Index
  passwordHash: string;
  role: 'student' | 'admin' | 'instructor';
  
  // Profile
  avatar?: string;
  bio?: string;
  
  // Gamification & Tiếng Đức
  coins: number;       // Xu tích lũy
  streak: number;      // Chuỗi ngày học liên tiếp
  lastStudyDate: Date; // Để tính streak
  
  isVerified: boolean;
  createdAt: Date;
}
2. Phân hệ Khóa học (Course Content)
Sử dụng cấu trúc Embedding cho Sections để tối ưu hiệu suất đọc.

TypeScript

// models/Course.ts
interface ICourse {
  _id: ObjectId;
  title: string;
  slug: string;        // Unique Index (URL SEO: /khoa-hoc/tieng-duc-a1)
  description: string;
  thumbnail: string;
  
  // Pricing & Info
  price: number;
  originalPrice: number; // Giá gốc (để hiện giảm giá)
  level: 'A1' | 'A2' | 'B1' | 'B2';
  tags: string[];        // VD: ["Giao tiếp", "Ngữ pháp"]
  
  // Content Structure
  sections: [{
    _id: ObjectId;
    title: string;       // Tên chương
    lessons: [{
      _id: ObjectId;
      title: string;
      type: 'video' | 'quiz' | 'text';
      videoUrl?: string; // Link video (Private Youtube/Cloudinary)
      duration: number;  // Thời lượng (phút)
      isPreview: boolean;// Cho phép học thử không cần mua
      content?: string;  // HTML content (nếu là bài đọc)
    }]
  }];

  // Stats
  instructor: ObjectId;  // Ref User
  totalStudents: number;
  ratingAverage: number;
  isPublished: boolean;
  createdAt: Date;
}
3. Phân hệ Flashcard (Spaced Repetition)
Lưu ý: Tách biệt "Dữ liệu thẻ" (Deck/Card) và "Tiến độ học của từng người" (CardProgress).

TypeScript

// models/Deck.ts (Bộ thẻ)
interface IDeck {
  _id: ObjectId;
  name: string;          // VD: "Top 100 Động từ A1"
  courseId?: ObjectId;   // (Optional) Nếu bộ thẻ đi kèm khóa học
  description: string;
  level: 'A1' | 'A2' | 'B1';
  totalCards: number;
  isPublic: boolean;
}

// models/Card.ts (Thẻ từ vựng)
interface ICard {
  _id: ObjectId;
  deckId: ObjectId;      // Ref Deck
  frontSide: {
    text: string;        // Tiếng Đức: "der Hund"
    audioUrl?: string;   // Link file phát âm
    imageUrl?: string;
  };
  backSide: {
    text: string;        // Tiếng Việt: "Con chó"
    exampleSentence?: string; // "Der Hund bellt."
  };
}

// models/CardProgress.ts (Tiến độ học - Quan trọng nhất)
// Áp dụng thuật toán SM-2
interface ICardProgress {
  _id: ObjectId;
  userId: ObjectId;      // Ref User
  cardId: ObjectId;      // Ref Card
  deckId: ObjectId;      // Ref Deck (để query nhanh tiến độ theo bộ)
  
  // SM-2 Algorithm Params
  box: number;           // Hộp hiện tại (0-5)
  easeFactor: number;    // Độ khó (mặc định 2.5)
  interval: number;      // Số ngày đến lần ôn tiếp theo
  
  nextReviewDate: Date;  // Ngày cần ôn tập lại (Query field này cho bài học hôm nay)
  status: 'new' | 'learning' | 'review' | 'mastered';
  lastReviewDate: Date;
}
4. Phân hệ Học tập & Thanh toán (LMS & Commerce)
TypeScript

// models/Enrollment.ts (Quản lý học viên)
interface IEnrollment {
  _id: ObjectId;
  userId: ObjectId;
  courseId: ObjectId;
  
  // Tracking
  completedLessons: ObjectId[]; // List ID các bài đã học xong
  lastAccessLessonId: ObjectId; // Resume learning
  progressPercent: number;      // 0-100%
  isCompleted: boolean;
  enrolledAt: Date;
}

// models/Order.ts (Đơn hàng)
interface IOrder {
  _id: ObjectId;
  userId: ObjectId;
  items: [{
    courseId: ObjectId;
    price: number;
  }];
  totalAmount: number;
  
  // Payment Gateway Info
  paymentMethod: 'vnpay' | 'momo' | 'banking';
  paymentStatus: 'pending' | 'success' | 'failed';
  transactionId: string; // Mã giao dịch từ VNPay/Momo trả về
  createdAt: Date;
}
III. QUY TRÌNH PHÁT TRIỂN (Dựa trên Reference)
Bước 1: Backend Setup
Khởi tạo dự án Node.js + Express + TypeScript.

Cài đặt Mongoose và định nghĩa các Schema theo Mục II.

API Auth: Implement JWT Authentication (tham khảo LMS Learn).

API Course: CRUD khóa học, Upload video (xử lý streaming cơ bản).

Bước 2: Flashcard Engine Logic
Viết thuật toán SM-2 (SuperMemo 2) để tính nextReviewDate trong model CardProgress.

API GET /api/flashcards/due: Lấy danh sách thẻ cần ôn tập hôm nay (Filter: nextReviewDate <= Date.now()).

Bước 3: Frontend Implementation
Setup React + Tailwind CSS.

Course Player: Tích hợp react-player, chặn click chuột phải để bảo vệ bản quyền video cơ bản.

Flashcard UI: Tạo component lật thẻ (Flip Card), hiển thị nút đánh giá độ nhớ (Quên / Nhớ / Dễ) để gửi về server tính toán lại ngày ôn.

Bước 4: Thanh toán
Tích hợp VNPay/Momo (Sandbox mode).

Xử lý Webhook (IPN): Khi cổng thanh toán gọi lại Server -> Update Order.status = 'success' -> Tạo Enrollment cho user.