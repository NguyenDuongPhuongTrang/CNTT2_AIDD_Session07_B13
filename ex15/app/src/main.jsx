import {useState} from 'react';
import {createRoot} from 'react-dom/client';
import BookingForm from './BookingForm.jsx';
import MyBookings from './MyBookings.jsx';
import Rooms from './Rooms.jsx';
import './styles.css';

const USERS = ['Nam', 'Hà', 'Linh'];

const TITLES = {
  rooms: 'Phòng họp',
  book: 'Đặt phòng họp',
  my: 'Lịch của tôi',
};

function App() {
  const [screen, setScreen] = useState('rooms');
  const [selectedRoomId, setSelectedRoomId] = useState(null);
  const [currentUser, setCurrentUser] = useState('Nam');

  const handleBookRoom = (roomId) => {
    setSelectedRoomId(roomId ?? null);
    setScreen('book');
  };

  return (
    <main className="app-container">
      <header className="app-header">
        <h1>{TITLES[screen]}</h1>
        <div className="app-controls">
          <label className="user-switcher">
            Người dùng
            <select
              aria-label="Người dùng"
              value={currentUser}
              onChange={(event) => setCurrentUser(event.target.value)}
            >
              {USERS.map((user) => (
                <option key={user} value={user}>
                  {user}
                </option>
              ))}
            </select>
          </label>
          <nav className="app-nav" aria-label="Điều hướng chính">
            <button
              type="button"
              className={screen === 'rooms' ? 'nav-btn active' : 'nav-btn'}
              onClick={() => setScreen('rooms')}
            >
              Phòng họp
            </button>
            <button
              type="button"
              className={screen === 'book' ? 'nav-btn active' : 'nav-btn'}
              onClick={() => setScreen('book')}
            >
              Đặt phòng
            </button>
            <button
              type="button"
              className={screen === 'my' ? 'nav-btn active' : 'nav-btn'}
              onClick={() => setScreen('my')}
            >
              Lịch của tôi
            </button>
          </nav>
        </div>
      </header>
      {screen === 'rooms' && <Rooms onBookRoom={handleBookRoom} />}
      {screen === 'book' && <BookingForm initialRoomId={selectedRoomId} currentUser={currentUser} />}
      {screen === 'my' && (
        <MyBookings onBookRoom={() => handleBookRoom()} currentUser={currentUser} users={USERS} />
      )}
    </main>
  );
}

createRoot(document.getElementById('root')).render(<App />);
