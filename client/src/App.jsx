import { Routes, Route, Navigate } from 'react-router-dom';
import { ProtectedRoute, GuestRoute } from './components/RouteGuards.jsx';
import ServerNotice from './components/ServerNotice.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import Projects from './pages/Projects.jsx';
import Board from './pages/Board.jsx';
import './App.css';

function App() {
  return (
    <>
      <Routes>
        <Route element={<GuestRoute />}>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
        </Route>

        <Route element={<ProtectedRoute />}>
          <Route path="/projects" element={<Projects />} />
          <Route path="/projects/:projectId" element={<Board />} />
        </Route>

        <Route path="*" element={<Navigate to="/projects" replace />} />
      </Routes>

      <ServerNotice />
    </>
  );
}

export default App;