import BilliardsCanvas from './components/BilliardsCanvas'
import './App.css'

function App() {
  return (
    <div className="app">
      <header className="app-header">
        <h1>台球单人游戏</h1>
      </header>
      <main className="app-main">
        <BilliardsCanvas />
      </main>
    </div>
  )
}

export default App
