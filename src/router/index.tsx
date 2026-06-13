import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import MainLayout from '../components/layout/MainLayout';
import Dashboard from '../pages/Dashboard';
import SiteList from '../pages/sites/SiteList';
import SiteDetail from '../pages/sites/SiteDetail';
import MissionList from '../pages/missions/MissionList';
import MissionDetail from '../pages/missions/MissionDetail';
import ArtifactList from '../pages/artifacts/ArtifactList';
import ArtifactDetail from '../pages/artifacts/ArtifactDetail';
import GridsDemo from '../pages/grids/GridsDemo';
import LabCenter from '../pages/LabCenter';
import EnvironmentCenter from '../pages/EnvironmentCenter';
import ReportCenter from '../pages/ReportCenter';

const AppRouter = () => (
  <BrowserRouter future={{ v7_relativeSplatPath: true }}>
    <Routes>
      <Route path="/" element={<MainLayout />}>
        <Route index element={<Dashboard />} />
        <Route path="sites" element={<SiteList />} />
        <Route path="sites/:id" element={<SiteDetail />} />
        <Route path="missions" element={<MissionList />} />
        <Route path="missions/:id" element={<MissionDetail />} />
        <Route path="artifacts" element={<ArtifactList />} />
        <Route path="artifacts/:id" element={<ArtifactDetail />} />
        <Route path="grids-demo" element={<GridsDemo />} />
        <Route path="lab" element={<LabCenter />} />
        <Route path="environment" element={<EnvironmentCenter />} />
        <Route path="reports" element={<ReportCenter />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  </BrowserRouter>
);

export default AppRouter;
