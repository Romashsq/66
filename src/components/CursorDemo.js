import React, { useState } from 'react';

const CursorDemo = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState(null);
  const [department, setDepartment] = useState('');

  const getUsersWithCursor = async () => {
    setLoading(true);
    setUsers([]);
    setStats(null);
    
    try {
      const params = {};
      if (department) params.department = department;
      
      const response = await fetch(`/api/users/cursor?${new URLSearchParams(params)}`);
      const data = await response.json();
      
      if (data.success) {
        setUsers(data.data);
        setStats({
          totalProcessed: data.totalProcessed,
          hasMore: data.hasMore
        });
      } else {
        alert('❌ Ошибка: ' + data.error);
      }
    } catch (error) {
      alert('❌ Ошибка сети: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card">
      <h2>🎯 Курсоры MongoDB</h2>
      <p>Эффективная обработка больших объемов данных с помощью курсоров</p>
      
      <div className="controls">
        <select 
          value={department} 
          onChange={(e) => setDepartment(e.target.value)}
        >
          <option value="">Все отделы</option>
          <option value="IT">IT</option>
          <option value="HR">HR</option>
          <option value="Finance">Finance</option>
          <option value="Marketing">Marketing</option>
          <option value="Sales">Sales</option>
        </select>
        
        <button onClick={getUsersWithCursor} disabled={loading}>
          {loading ? 'Загрузка...' : 'Получить данные (курсор)'}
        </button>
      </div>

      {stats && (
        <div className="stats">
          <p>Обработано записей: <strong>{stats.totalProcessed}</strong></p>
          <p>Есть еще данные: <strong>{stats.hasMore ? 'Да' : 'Нет'}</strong></p>
        </div>
      )}

      {users.length > 0 && (
        <div className="table-container">
          <h3>Данные пользователей (первые 20):</h3>
          <table>
            <thead>
              <tr>
                <th>Имя</th>
                <th>Email</th>
                <th>Возраст</th>
                <th>Зарплата</th>
                <th>Отдел</th>
              </tr>
            </thead>
            <tbody>
              {users.slice(0, 20).map((user, index) => (
                <tr key={index}>
                  <td>{user.name}</td>
                  <td>{user.email}</td>
                  <td>{user.age}</td>
                  <td>${user.salary.toLocaleString()}</td>
                  <td>{user.department}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {users.length > 20 && (
            <p>... и еще {users.length - 20} записей</p>
          )}
        </div>
      )}
    </div>
  );
};

export default CursorDemo;