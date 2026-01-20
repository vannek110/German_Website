---
description: # PROJECT RULES & GUIDELINES
---



## 1. TECH STACK & ARCHITECTURE
- **Frontend:** React (Vite), TypeScript, Tailwind CSS, Shadcn/UI (Components), React Query (State Management), React Hook Form (Forms).
- **Backend:** Node.js, Express, TypeScript, Mongoose (MongoDB ODM).
- **Database:** MongoDB Atlas.
- **Architecture:** - Backend: MVC Pattern (Model - View/Route - Controller). Tách biệt Business Logic vào `services/`.
  - Frontend: Feature-based structure (`src/features/auth`, `src/features/courses`).

## 2. CODING STANDARDS
- **TypeScript Strictness:** - KHÔNG sử dụng `any`. Luôn định nghĩa Interface/Type rõ ràng (ưu tiên định nghĩa trong `src/types` hoặc `models`).
  - Sử dụng Zod để validate dữ liệu từ API (runtime validation).
- **Naming Convention:** - Biến/Hàm: camelCase (`getUserProfile`).
  - Component: PascalCase (`CourseCard`).
  - Constant: UPPER_SNAKE_CASE (`MAX_RETRY_COUNT`).
- **Comments:** Chỉ comment ở những logic phức tạp (thuật toán Flashcard, Payment webhook). Không comment những thứ hiển nhiên.

## 3. BACKEND SPECIFIC RULES
- **Error Handling:** KHÔNG dùng try-catch thủ công trong mọi Controller. Phải sử dụng `catchAsync` middleware và `AppError` class global.
- **Security:** - Luôn sanitize input (chống NoSQL Injection).
  - Không bao giờ trả về password hash trong API response.
  - Rate limiting cho các route Auth và Payment.
- **Controller Logic:** Controller chỉ làm nhiệm vụ nhận Request và trả Response. Logic xử lý dữ liệu phải nằm trong `Service`.

## 4. FRONTEND SPECIFIC RULES
- **UI/UX:** - Mobile-first approach với Tailwind CSS.
  - Luôn có trạng thái `Loading` (Skeleton) và `Error` cho mọi tác vụ fetch dữ liệu.
- **Forms:** Sử dụng `react-hook-form` kết hợp `zod` resolver.
- **Performance:** Sử dụng `Lazy loading` cho các heavy component (Video Player, Admin Dashboard).

## 5. PROJECT SPECIFIC DOMAIN (GERMAN LMS)
- **Language:** Hỗ trợ UTF-8 đầy đủ cho tiếng Đức (Umlauts: ä, ö, ü, ß).
- **Flashcard Algorithm:** - Mọi logic tính toán ngày ôn tập (Spaced Repetition) PHẢI nằm ở Backend. Frontend chỉ hiển thị thẻ.
  - Sử dụng thuật toán SM-2 làm chuẩn.
- **Video Protection:** Không bao giờ để lộ link gốc video trong thẻ `<video src="...">` nếu không có cơ chế bảo vệ (dùng Signed URL hoặc Blob).

## 6. WORKFLOW
- Khi tạo file mới, luôn bắt đầu bằng việc định nghĩa Type/Interface trước.
- Khi sửa code, không được xóa các đoạn code cũ nếu không chắc chắn (hãy comment lại hoặc hỏi user).
- Luôn kiểm tra file `API_System_Spec.txt` trước khi viết API endpoint để đảm bảo đúng route và method.