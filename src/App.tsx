// Job: route table. Imports Layout and PlaceholderPage; exports App.
import { Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import { PAGES } from './config';
import PlaceholderPage from './pages/PlaceholderPage';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        {PAGES.map((page) => (
          <Route key={page.path} path={page.path} element={<PlaceholderPage titleKey={page.titleKey} />} />
        ))}
        <Route path="*" element={<PlaceholderPage titleKey="notfound.title" />} />
      </Route>
    </Routes>
  );
}