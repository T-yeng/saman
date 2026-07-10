import { Routes, Route } from 'react-router-dom'
import Navbar from './components/layout/Navbar'
import MiniPlayer from './components/radio/MiniPlayer'
import HomePage from './components/home/HomePage'
import RadioPage from './components/radio/RadioPage'
import FeedPage from './components/feed/FeedPage'
import SchedulePage from './components/schedule/SchedulePage'
import AboutPage from './components/about/AboutPage'
import ProfilePage from './components/about/ProfilePage'
import AdminPanel from './components/admin/AdminPanel'
import GalleryPage from './components/gallery/GalleryPage'

export default function App() {
  return (
    <div className="app-layout">
      <Navbar />
      <main className="app-main">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/radio" element={<RadioPage />} />
          <Route path="/feed" element={<FeedPage />} />
          <Route path="/schedule" element={<SchedulePage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/gallery" element={<GalleryPage />} />
          <Route path="/admin" element={<AdminPanel />} />
        </Routes>
      </main>
      <MiniPlayer />
    </div>
  )
}
