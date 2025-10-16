import React, { useState } from 'react';

const AggregationDemo = () => {
  const [departmentStats, setDepartmentStats] = useState([]);
  const [ageStats, setAgeStats] = useState([]);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('department');

  const getDepartmentStats = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/stats/department');
      const data = await response.json();
      
      if (data.success) {
        setDepartmentStats(data.data);
        setActiveTab('department');
      } else {
        alert('❌ Ошибка: ' + data.error);
      }
    } catch (error) {
      alert('❌ Ошибка сети: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const getAgeStats = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/stats/age');
      const data = await response.json();
      
      if (data.success) {
        setAgeStats(data.data);
        setActiveTab('age');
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
      <h2>📈 Агрегационные запросы</h2>
      <p>Сложная аналитика данных с помощью MongoDB Aggregation Pipeline</p>
      
      <div className="button-group">
        <button onClick={getDepartmentStats} disabled={loading}>
          {loading ? 'Загрузка...' : '📊 Статистика по отделам'}
        </button>
        <button onClick={getAgeStats} disabled={loading}>
          {loading ? 'Загрузка...' : '👥 Возрастная статистика'}
        </button>
      </div>

      {activeTab === 'department' && departmentStats.length > 0 && (
        <div className="table-container">
          <h3>Статистика по отделам</h3>
          <table>
            <thead>
              <tr>
                <th>Отдел</th>
                <th>Сотрудников</th>
                <th>Средняя зарплата</th>
              </tr>
            </thead>
            <tbody>
              {departmentStats.map((dept, index) => (
                <tr key={index}>
                  <td><strong>{dept.department}</strong></td>
                  <td>{dept.totalEmployees}</td>
                  <td>${dept.averageSalary?.toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'age' && ageStats.length > 0 && (
        <div className="table-container">
          <h3>Возрастная статистика</h3>
          <table>
            <thead>
              <tr>
                <th>Возрастная группа</th>
                <th>Количество</th>
                <th>Средняя зарплата</th>
              </tr>
            </thead>
            <tbody>
              {ageStats.map((ageGroup, index) => (
                <tr key={index}>
                  <td><strong>{ageGroup.ageRange}</strong></td>
                  <td>{ageGroup.count}</td>
                  <td>${ageGroup.averageSalary?.toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AggregationDemo;