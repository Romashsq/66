import React from 'react';
import DataInfo from './components/DataInfo';
import CursorDemo from './components/CursorDemo';
import AggregationDemo from './components/AggregationDemo';
import './App.css';

function App() {
  return (
    <div className="App">
      <header className="header">
        <h1>MongoDB Курсоры & Агрегации</h1>
        <p>Демонстрация работы с курсорами и агрегационными запросами в MongoDB</p>
      </header>

      <main className="main">
        <DataInfo />
        <CursorDemo />
        <AggregationDemo />
      </main>

      <footer className="footer">
        <p>React + Express + MongoDB Atlas</p>
      </footer>
    </div>
  );
}

export default App;