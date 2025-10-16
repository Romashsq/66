import React, { useState } from 'react';

const DataInfo = () => {
  const [info, setInfo] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const seedData = async () => {
    setLoading(true);
    setMessage('');
    try {
      const response = await fetch('/api/seed', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        }
      });
      const data = await response.json();
      
      if (data.success) {
        setMessage(`✅ Успешно создано ${data.usersCreated} пользователей`);
      } else {
        setMessage('❌ Ошибка: ' + data.error);
      }
    } catch (error) {
      setMessage('❌ Ошибка сети: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const getInfo = async () => {
    setLoading(true);
    setMessage('');
    try {
      const response = await fetch('/api/info');
      const data = await response.json();
      
      if (data.success) {
        setInfo(data.data);
      } else {
        setMessage('❌ Ошибка: ' + data.error);
      }
    } catch (error) {
      setMessage('❌ Ошибка сети: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card">
      <h2>📊 Управление данными</h2>
      
      <div className="button-group">
        <button onClick={seedData} disabled={loading}>
          {loading ? 'Создание...' : '🔄 Создать тестовые данные'}
        </button>
        <button onClick={getInfo} disabled={loading}>
          {loading ? 'Загрузка...' : '📈 Информация о коллекции'}
        </button>
      </div>

      {message && (
        <div className={`message ${message.includes('Ошибка') ? 'error' : 'success'}`}>
          {message}
        </div>
      )}

      {info && (
        <div className="info-grid">
          <div className="stat">
            <div className="stat-value">{info.totalUsers}</div>
            <div className="stat-label">Всего пользователей</div>
          </div>
          <div className="stat">
            <div className="stat-value">{info.activeUsers}</div>
            <div className="stat-label">Активных</div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DataInfo;