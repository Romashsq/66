import express from 'express';
import User from '../models/User.js';

const router = express.Router();

// Курсор для получения пользователей
router.get('/users/cursor', async (req, res) => {
  try {
    const { batchSize = 100, department } = req.query;
    const query = department ? { department } : {};
    
    const cursor = User.find(query)
      .sort({ _id: 1 })
      .lean()
      .cursor({ 
        batchSize: parseInt(batchSize)
      });

    let users = [];
    let processedCount = 0;
    const maxResults = 500;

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
      
      if (processedCount >= maxResults) {
        await cursor.close();
        break;
      }
    }

    res.json({
      success: true,
      data: users,
      totalProcessed: processedCount,
      hasMore: processedCount === maxResults
    });

  } catch (error) {
    console.error('Cursor error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Агрегация - статистика по отделам
router.get('/stats/department', async (req, res) => {
  try {
    const stats = await User.aggregate([
      {
        $match: { isActive: true }
      },
      {
        $group: {
          _id: '$department',
          totalEmployees: { $sum: 1 },
          averageSalary: { $avg: '$salary' },
          maxSalary: { $max: '$salary' },
          minSalary: { $min: '$salary' },
          totalSalary: { $sum: '$salary' },
          averageAge: { $avg: '$age' }
        }
      },
      {
        $project: {
          department: '$_id',
          totalEmployees: 1,
          averageSalary: { $round: ['$averageSalary', 2] },
          maxSalary: 1,
          minSalary: 1,
          totalSalary: 1,
          averageAge: { $round: ['$averageAge', 1] },
          _id: 0
        }
      },
      {
        $sort: { totalEmployees: -1 }
      }
    ]);

    res.json({
      success: true,
      data: stats,
      generatedAt: new Date().toISOString()
    });

  } catch (error) {
    console.error('Aggregation error:', error);
    res.status(500).json({ error: 'Failed to generate statistics' });
  }
});

// Агрегация - возрастная статистика
router.get('/stats/age', async (req, res) => {
  try {
    const ageStats = await User.aggregate([
      {
        $match: { isActive: true }
      },
      {
        $bucket: {
          groupBy: '$age',
          boundaries: [18, 25, 35, 45, 55, 65, 120],
          default: 'Other',
          output: {
            count: { $sum: 1 },
            averageSalary: { $avg: '$salary' },
            departments: { $addToSet: '$department' }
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
          departmentCount: { $size: '$departments' },
          _id: 0
        }
      },
      {
        $sort: { ageRange: 1 }
      }
    ]);

    res.json({ success: true, data: ageStats });

  } catch (error) {
    console.error('Age stats error:', error);
    res.status(500).json({ error: 'Failed to generate age statistics' });
  }
});

// Создание тестовых данных
router.post('/seed', async (req, res) => {
  try {
    await User.deleteMany({});

    const departments = ['IT', 'HR', 'Finance', 'Marketing', 'Sales'];
    const testUsers = [];

    for (let i = 0; i < 200; i++) {
      const department = departments[Math.floor(Math.random() * departments.length)];
      const baseSalary = department === 'IT' ? 50000 : 
                        department === 'Finance' ? 45000 : 
                        department === 'Sales' ? 40000 : 35000;
      
      testUsers.push({
        name: `User ${i + 1}`,
        email: `user${i + 1}@example.com`,
        age: Math.floor(Math.random() * (65 - 18 + 1)) + 18,
        salary: baseSalary + Math.floor(Math.random() * 30000),
        department: department,
        joinDate: new Date(Date.now() - Math.floor(Math.random() * 365 * 24 * 60 * 60 * 1000)),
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
    console.error('Seed error:', error);
    res.status(500).json({ error: 'Failed to create test data' });
  }
});


router.get('/info', async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const activeUsers = await User.countDocuments({ isActive: true });
    const departmentCounts = await User.aggregate([
      { $group: { _id: '$department', count: { $sum: 1 } } }
    ]);

    res.json({
      success: true,
      data: {
        totalUsers,
        activeUsers,
        departmentCounts,
        collection: 'users'
      }
    });

  } catch (error) {
    console.error('Info error:', error);
    res.status(500).json({ error: 'Failed to get collection info' });
  }
});

export default router;