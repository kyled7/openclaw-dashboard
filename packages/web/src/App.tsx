import { Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Sessions from './pages/Sessions';
import CronJobs from './pages/CronJobs';
import Memory from './pages/Memory';
import MemoryFile from './pages/MemoryFile';
import Gateway from './pages/Gateway';
import System from './pages/System';

function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/sessions" element={<Sessions />} />
        <Route path="/crons" element={<CronJobs />} />
        <Route path="/memory" element={<Memory />} />
        <Route path="/memory/:filename" element={<MemoryFile />} />
        <Route path="/gateway" element={<Gateway />} />
        <Route path="/system" element={<System />} />
      </Routes>
    </Layout>
  );
}

export default App;