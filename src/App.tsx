// Job: route table plus the offline notice. Imports Layout and pages; exports App.
import { Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import OfflineNotice from './components/OfflineNotice';
import { PAGES } from './config';
import ChecklistPage from './pages/ChecklistPage';
import ComparePage from './pages/ComparePage';
import ListPage from './pages/ListPage';
import PlaceholderPage from './pages/PlaceholderPage';
import PrivacyPage from './pages/PrivacyPage';
import ProfilePage from './pages/ProfilePage';
import QuizPage from './pages/QuizPage';
import ResultsPage from './pages/ResultsPage';

const SCREENS: Record<string, JSX.Element> = {
  '/profile': <ProfilePage />,
  '/quiz': <QuizPage />,
  '/results': <ResultsPage />,
  '/compare': <ComparePage />,
  '/list': <ListPage />,
  '/checklist': <ChecklistPage />,
  '/privacy': <PrivacyPage />,
};

export default function App() {
  return (
    <>
      <OfflineNotice />
      <Routes>
        <Route element={<Layout />}>
          {PAGES.map((page) => (
            <Route key={page.path} path={page.path}
              element={SCREENS[page.path] ?? <PlaceholderPage titleKey={page.titleKey} />} />
          ))}
          <Route path="*" element={<PlaceholderPage titleKey="notfound.title" />} />
        </Route>
      </Routes>
    </>
  );
}