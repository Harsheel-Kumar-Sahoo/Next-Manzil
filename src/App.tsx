// Job: route table. Imports Layout and pages; exports App.
import { Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import { PAGES } from './config';
import PlaceholderPage from './pages/PlaceholderPage';
import ProfilePage from './pages/ProfilePage';
import QuizPage from './pages/QuizPage';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        {PAGES.map((page) => (
          <Route key={page.path} path={page.path} element={
            page.path === '/profile' ? <ProfilePage />
              : page.path === '/quiz' ? <QuizPage />
                : <PlaceholderPage titleKey={page.titleKey} />
          } />
        ))}
        <Route path="*" element={<PlaceholderPage titleKey="notfound.title" />} />
      </Route>
    </Routes>
  );
}