const mongoose = require('mongoose');

const mongoURI = 'mongodb://localhost:27017/german-lms';

const CategorySchema = new mongoose.Schema({
    title: String,
    slug: { type: String, unique: true },
    description: String,
    thumbnail: String,
    order: Number
});

const CourseSchema = new mongoose.Schema({
    title: String,
    slug: { type: String, unique: true },
    description: String,
    thumbnail: String,
    price: Number,
    originalPrice: Number,
    level: String,
    isPublished: { type: Boolean, default: true },
    category: mongoose.Schema.Types.ObjectId,
    instructor: mongoose.Schema.Types.ObjectId,
    totalStudents: { type: Number, default: 0 },
    ratingAverage: { type: Number, default: 4.5 },
    sections: [{
        title: String,
        order: Number,
        lessons: [{
            title: String,
            type: { type: String, enum: ['video', 'quiz', 'text'] },
            videoUrl: String,
            content: String,
            duration: Number,
            isPreview: Boolean
        }]
    }]
});

const DeckSchema = new mongoose.Schema({
    title: String,
    description: String,
    thumbnail: String,
    level: String,
    totalCards: { type: Number, default: 0 },
    isPublic: { type: Boolean, default: true },
    author: mongoose.Schema.Types.ObjectId,
    courseId: mongoose.Schema.Types.ObjectId
});

const CardSchema = new mongoose.Schema({
    front: String,
    back: String,
    example: String,
    deckId: mongoose.Schema.Types.ObjectId,
    createdAt: { type: Date, default: Date.now }
});

const Category = mongoose.model('Category', CategorySchema);
const Course = mongoose.model('Course', CourseSchema);
const Deck = mongoose.model('Deck', DeckSchema);
const Card = mongoose.model('Card', CardSchema);

async function seed() {
    try {
        await mongoose.connect(mongoURI);
        console.log('✅ Connected to MongoDB');

        // 1. Create Categories
        const categories = [
            { title: 'Tiếng Đức A1', slug: 'deutsch-a1', description: 'Cơ bản cho người mới', order: 1 },
            { title: 'Tiếng Đức A2', slug: 'deutsch-a2', description: 'Giao tiếp thông thường', order: 2 },
            { title: 'Luyện thi Goethe', slug: 'goethe-prep', description: 'Ôn tập các kỹ năng thi', order: 3 },
        ];

        for (const cat of categories) {
            await Category.findOneAndUpdate({ slug: cat.slug }, cat, { upsert: true });
        }
        const catA1 = await Category.findOne({ slug: 'deutsch-a1' });
        const catA2 = await Category.findOne({ slug: 'deutsch-a2' });

        console.log('📂 Categories seeded');

        // 2. Create Courses
        const courses = [
            {
                title: 'Chinh phục tiếng Đức A1 từ con số 0',
                slug: 'chinh-phuc-a1',
                description: 'Khóa học toàn diện bao gồm 20 bài giảng và 100 bài tập thực hành.',
                thumbnail: 'https://images.unsplash.com/photo-1527335448344-9f79e8538779?auto=format&fit=crop&w=800',
                price: 599000,
                originalPrice: 999000,
                level: 'A1',
                category: catA1._id,
                sections: [
                    {
                        title: 'Chương 1: Chào hỏi và Làm quen',
                        order: 1,
                        lessons: [
                            { title: 'Bài 1: Bảng chữ cái', type: 'video', videoUrl: 'https://www.youtube.com/embed/zNpeH6652Gk', duration: 10, isPreview: true },
                            { title: 'Bài 2: Các câu chào hỏi thông dụng', type: 'video', videoUrl: 'https://www.youtube.com/embed/YpXjM9mFz_U', duration: 15, isPreview: false },
                            { title: 'Bài 3: Cách giới thiệu bản thân', type: 'text', content: 'Trong bài này chúng ta sẽ học cách nói: Ich bin..., Mein Name ist...', isPreview: false }
                        ]
                    }
                ]
            },
            {
                title: 'Tiếng Đức A2: Giao tiếp tự tin',
                slug: 'deutsch-a2-comm',
                description: 'Tập trung vào kỹ năng nghe nói và mở rộng vốn từ vựng thông dụng.',
                thumbnail: 'https://images.unsplash.com/photo-1550439062-609e1531270e?auto=format&fit=crop&w=800',
                price: 750000,
                originalPrice: 1200000,
                level: 'A2',
                category: catA2._id,
            }
        ];

        for (const course of courses) {
            await Course.findOneAndUpdate({ slug: course.slug }, course, { upsert: true });
        }
        const courseA1 = await Course.findOne({ slug: 'chinh-phuc-a1' });

        console.log('📚 Courses seeded with lessons');

        // 3. Create Decks & Cards
        const decks = [
            {
                title: 'Từ vựng A1 - Bài 1',
                level: 'A1',
                totalCards: 3,
                courseId: courseA1._id,
            }
        ];

        for (const deckData of decks) {
            const d = await Deck.findOneAndUpdate({ title: deckData.title }, deckData, { upsert: true, new: true });

            const cards = [
                { front: 'Guten Tag', back: 'Chào ngày mới / Xin chào', example: 'Guten Tag! Wie geht es Ihnen?', deckId: d._id },
                { front: 'Danke schön', back: 'Cảm ơn rất nhiều', example: 'Danke schön cho sự giúp đỡ của bạn.', deckId: d._id },
                { front: 'Auf Wiedersehen', back: 'Tạm biệt', example: 'Auf Wiedersehen, bis bald!', deckId: d._id }
            ];

            for (const card of cards) {
                await Card.findOneAndUpdate({ front: card.front, deckId: card.deckId }, card, { upsert: true });
            }
        }

        console.log('🗂️ Decks & Cards seeded');
        console.log('✨ Seeding process completed successfully!');
        process.exit(0);
    } catch (err) {
        console.error('❌ Error seeding data:', err);
        process.exit(1);
    }
}

seed();
