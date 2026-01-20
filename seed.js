const mongoose = require('mongoose');

const mongoURI = 'mongodb://localhost:27017/german-lms';

async function seed() {
    try {
        await mongoose.connect(mongoURI);
        console.log('Connected to MongoDB');

        const Category = mongoose.model('Category', new mongoose.Schema({
            title: String, slug: String, description: String
        }));

        const Course = mongoose.model('Course', new mongoose.Schema({
            title: String, slug: String, description: String, price: Number, level: String, isPublished: Boolean, thumbnail: String, category: mongoose.Schema.Types.ObjectId
        }));

        // Clear existing
        // await Category.deleteMany({});
        // await Course.deleteMany({});

        const cat = await Category.findOneAndUpdate(
            { slug: 'deutsch-a1' },
            { title: 'Tiếng Đức Cơ Bản', slug: 'deutsch-a1', description: 'Dành cho người mới bắt đầu' },
            { upsert: true, new: true }
        );

        await Course.findOneAndUpdate(
            { slug: 'chinh-phuc-a1' },
            {
                title: 'Chinh phục tiếng Đức A1',
                slug: 'chinh-phuc-a1',
                description: 'Học tiếng Đức từ con số 0',
                price: 599000,
                level: 'A1',
                isPublished: true,
                thumbnail: 'https://images.unsplash.com/photo-1527335448344-9f79e8538779?auto=format&fit=crop&w=400',
                category: cat._id
            },
            { upsert: true }
        );

        console.log('Seeding completed!');
        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
}

seed();
