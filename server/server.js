import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import mongoose from 'mongoose';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Подключение к MongoDB
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ MongoDB Connected');
  } catch (error) {
    console.error('❌ MongoDB connection error:', error.message);
  }
};

// Модель пользователя
const userSchema = new mongoose.Schema({
  name: String,
  email: String,
  age: Number,
  salary: Number,
  department: String,
  isActive: Boolean
}, { timestamps: true });

const User = mongoose.model('User', userSchema);

// Маршруты API
app.get('/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    database: 'Connected'
  });
});

// Информация о коллекции
app.get('/api/info', async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const activeUsers = await User.countDocuments({ isActive: true });
    
    res.json({
      success: true,
      data: {
        totalUsers,
        activeUsers,
        collection: 'users'
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Создание тестовых данных
app.post('/api/seed', async (req, res) => {
  try {
    await User.deleteMany({});

    const departments = ['IT', 'HR', 'Finance', 'Marketing', 'Sales'];
    const testUsers = [];

    for (let i = 0; i < 100; i++) {
      const department = departments[Math.floor(Math.random() * departments.length)];
      testUsers.push({
        name: `User ${i + 1}`,
        email: `user${i + 1}@example.com`,
        age: Math.floor(Math.random() * (65 - 18 + 1)) + 18,
        salary: Math.floor(Math.random() * 50000) + 30000,
        department: department,
        isActive: Math.random() > 0.1
      });
    }

    await User.insertMany(testUsers);

    res.json({
      success: true,
      message: 'Test data created successfully',
      usersCreated: testUsers.length
    });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Курсоры
app.get('/api/users/cursor', async (req, res) => {
  try {
    const { department } = req.query;
    const query = department ? { department } : {};
    
    const cursor = User.find(query).sort({ _id: 1 }).lean().cursor();
    let users = [];
    let processedCount = 0;

    for await (const doc of cursor) {
      users.push({
        id: doc._id,
        name: doc.name,
        email: doc.email,
        age: doc.age,
        salary: doc.salary,
        department: doc.department
      });
      
      processedCount++;
      if (processedCount >= 50) break;
    }

    res.json({
      success: true,
      data: users,
      totalProcessed: processedCount,
      hasMore: processedCount === 50
    });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Агрегация - статистика по отделам
app.get('/api/stats/department', async (req, res) => {
  try {
    const stats = await User.aggregate([
      {
        $group: {
          _id: '$department',
          totalEmployees: { $sum: 1 },
          averageSalary: { $avg: '$salary' },
          maxSalary: { $max: '$salary' },
          minSalary: { $min: '$salary' }
        }
      },
      {
        $project: {
          department: '$_id',
          totalEmployees: 1,
          averageSalary: { $round: ['$averageSalary', 2] },
          maxSalary: 1,
          minSalary: 1,
          _id: 0
        }
      },
      {
        $sort: { totalEmployees: -1 }
      }
    ]);

    res.json({
      success: true,
      data: stats
    });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Агрегация - возрастная статистика
app.get('/api/stats/age', async (req, res) => {
  try {
    const ageStats = await User.aggregate([
      {
        $bucket: {
          groupBy: '$age',
          boundaries: [18, 25, 35, 45, 55, 65, 120],
          default: 'Other',
          output: {
            count: { $sum: 1 },
            averageSalary: { $avg: '$salary' }
          }
        }
      },
      {
        $project: {
          ageRange: {
            $switch: {
              branches: [
                { case: { $eq: ['$_id', 18] }, then: '18-24' },
                { case: { $eq: ['$_id', 25] }, then: '25-34' },
                { case: { $eq: ['$_id', 35] }, then: '35-44' },
                { case: { $eq: ['$_id', 45] }, then: '45-54' },
                { case: { $eq: ['$_id', 55] }, then: '55-64' },
                { case: { $eq: ['$_id', 65] }, then: '65+' }
              ],
              default: 'Other'
            }
          },
          count: 1,
          averageSalary: { $round: ['$averageSalary', 2] },
          _id: 0
        }
      },
      {
        $sort: { ageRange: 1 }
      }
    ]);

    res.json({
      success: true,
      data: ageStats
    });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Запуск сервера
connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
    console.log(`✅ Health check: http://localhost:${PORT}/health`);
    console.log(`📊 API endpoints: http://localhost:${PORT}/api/*`);
  });
});