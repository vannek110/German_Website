import React, { useState, useEffect } from 'react';
import api from './api';
import { Play, ShoppingCart, CreditCard, Layers, User, LogOut, CheckCircle, ChevronRight, Eye } from 'lucide-react';

const App: React.FC = () => {
  const [user, setUser] = useState<any>(null);
  const [courses, setCourses] = useState<any[]>([]);
  const [enrolledCourses, setEnrolledCourses] = useState<any[]>([]);
  const [cart, setCart] = useState<any>(null);
  const [orders, setOrders] = useState<any[]>([]);
  const [decks, setDecks] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState('courses');
  const [authData, setAuthData] = useState({ email: '', password: '', name: '' });
  const [logs, setLogs] = useState<string[]>([]);

  // Learning State
  const [selectedCourse, setSelectedCourse] = useState<any>(null);
  const [selectedLesson, setSelectedLesson] = useState<any>(null);

  // Flashcard State
  const [activeDeck, setActiveDeck] = useState<any>(null);
  const [reviewCards, setReviewCards] = useState<any[]>([]);
  const [currentCardIndex, setCurrentCardIndex] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);

  const addLog = (msg: string) => setLogs(prev => [new Date().toLocaleTimeString() + ': ' + msg, ...prev.slice(0, 5)]);

  const fetchProfile = async () => {
    try {
      const res = await api.get('/client/me');
      setUser(res.data.data.user);
      addLog('Profile fetched');
      fetchEnrolledCourses();
    } catch (err) {
      setUser(null);
    }
  };

  useEffect(() => {
    fetchProfile();
    fetchCourses();
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.post('/auth/login', authData);
      localStorage.setItem('accessToken', res.data.accessToken);
      addLog('Login successful');
      fetchProfile();
    } catch (err: any) {
      addLog('Login failed: ' + err.response?.data?.message);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/auth/register', authData);
      addLog('Registration successful!');
    } catch (err: any) {
      addLog('Reg failed: ' + err.response?.data?.message);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('accessToken');
    setUser(null);
    setEnrolledCourses([]);
    addLog('Logged out');
  };

  const fetchCourses = async () => {
    try {
      const res = await api.get('/client/courses');
      setCourses(res.data.data.courses);
    } catch (err) {
      addLog('Failed to fetch courses');
    }
  };

  const fetchEnrolledCourses = async () => {
    try {
      const res = await api.get('/client/my-courses');
      setEnrolledCourses(res.data.data.courses);
    } catch (err) { }
  };

  const addToCart = async (courseId: string) => {
    try {
      await api.post('/client/cart', { courseId });
      addLog('Added to cart');
      fetchCart();
      setActiveTab('cart');
    } catch (err) {
      addLog('Failed to add to cart');
    }
  };

  const fetchCart = async () => {
    try {
      const res = await api.get('/client/cart');
      setCart(res.data.data.cart);
    } catch (err) { }
  };

  const checkout = async () => {
    try {
      const res = await api.post('/client/orders');
      addLog('Order created: ' + res.data.data.order._id);
      fetchOrders();
      // Auto-simulate payment success for testing
      await api.post('/payment/ipn/vnpay', {
        orderId: res.data.data.order._id,
        status: 'success',
        paymentId: 'MOCK_PAY_123'
      });
      addLog('Payment simulated: Success');
      fetchEnrolledCourses();
      fetchCart();
    } catch (err) {
      addLog('Checkout failed');
    }
  };

  const fetchOrders = async () => {
    try {
      const res = await api.get('/client/orders');
      setOrders(res.data.data.orders);
    } catch (err) { }
  };

  const fetchDecks = async () => {
    try {
      const res = await api.get('/client/decks');
      setDecks(res.data.data.decks);
    } catch (err) { }
  };

  const startLearning = async (slug: string) => {
    try {
      const res = await api.get(`/client/courses/${slug}`);
      setSelectedCourse(res.data.data.course);
      setSelectedLesson(null);
      setActiveTab('learning');
    } catch (err) {
      addLog('Failed to load course details');
    }
  };

  const loadLesson = async (lessonId: string) => {
    try {
      const res = await api.get(`/client/lessons/${lessonId}`);
      setSelectedLesson(res.data.data.lesson);
      addLog('Lesson loaded');
    } catch (err: any) {
      addLog('Access denied: ' + (err.response?.status === 403 ? 'Not enrolled' : 'Error'));
    }
  };

  const markLessonComplete = async (lessonId: string) => {
    try {
      await api.post(`/client/lessons/${lessonId}/progress`, { isCompleted: true });
      addLog('Lesson marked complete');
      fetchEnrolledCourses(); // Update progress %
    } catch (err) { }
  };

  const startReview = async (deckId: string) => {
    try {
      const res = await api.get(`/client/decks/${deckId}/review`);
      const allCards = [...res.data.data.newCards, ...res.data.data.dueCards];
      if (allCards.length === 0) {
        addLog('No cards due for review');
        return;
      }
      setReviewCards(allCards);
      setCurrentCardIndex(0);
      setShowAnswer(false);
      setActiveTab('review');
    } catch (err) { }
  };

  const submitCardResult = async (quality: number) => {
    const card = reviewCards[currentCardIndex];
    try {
      await api.post(`/client/cards/${card._id}/result`, { quality });
      addLog(`Card reviewed: ${quality}/5`);
      if (currentCardIndex + 1 < reviewCards.length) {
        setCurrentCardIndex(prev => prev + 1);
        setShowAnswer(false);
      } else {
        setActiveTab('flashcards');
        addLog('Review session finished');
      }
    } catch (err) { }
  };

  useEffect(() => {
    if (user) {
      fetchCart();
      fetchOrders();
      fetchDecks();
    }
  }, [user]);

  return (
    <div className="container">
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <h2 style={{ margin: 0 }}>🇩🇪 Deutsch Master (Test)</h2>
        {user ? (
          <div style={{ textAlign: 'right' }}>
            <span><b>{user.name}</b> • {user.coins} 🪙</span>
            <button onClick={handleLogout} style={{ marginLeft: '1rem', background: '#ef4444', padding: '0.3rem' }}><LogOut size={14} /></button>
          </div>
        ) : <span className='tag'>Guest</span>}
      </header>

      {!user && (
        <div className="card">
          <h3>Auth</h3>
          <form onSubmit={handleLogin} style={{ display: 'flex', gap: '0.5rem' }}>
            <input placeholder="Name" style={{ width: 80 }} onChange={e => setAuthData({ ...authData, name: e.target.value })} />
            <input placeholder="Email" style={{ flex: 1 }} onChange={e => setAuthData({ ...authData, email: e.target.value })} />
            <input type="password" placeholder="Pass" style={{ flex: 1 }} onChange={e => setAuthData({ ...authData, password: e.target.value })} />
            <button type="submit">Login</button>
            <button type="button" onClick={handleRegister} style={{ background: '#10b981' }}>Reg</button>
          </form>
        </div>
      )}

      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem', overflowX: 'auto' }}>
        <button className={activeTab === 'courses' ? '' : 'inactive'} onClick={() => setActiveTab('courses')}><Play size={14} /> Catalog</button>
        <button className={activeTab === 'my-courses' ? '' : 'inactive'} disabled={!user} onClick={() => setActiveTab('my-courses')}><CheckCircle size={14} /> My Learning</button>
        <button className={activeTab === 'cart' ? '' : 'inactive'} disabled={!user} onClick={() => setActiveTab('cart')}><ShoppingCart size={14} /> Cart ({cart?.items.length || 0})</button>
        <button className={activeTab === 'flashcards' ? '' : 'inactive'} disabled={!user} onClick={() => setActiveTab('flashcards')}><Layers size={14} /> Flashcards</button>
      </div>

      {activeTab === 'courses' && (
        <div className="grid">
          {courses.map(course => (
            <div key={course._id} className="card">
              <img src={course.thumbnail} style={{ width: '100%', borderRadius: '4px', height: 120, objectFit: 'cover' }} />
              <h4>{course.title}</h4>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className='tag'>{course.level}</span>
                <b>{course.price.toLocaleString()}đ</b>
              </div>
              <button onClick={() => addToCart(course._id)} style={{ width: '100%', marginTop: '0.5rem' }} disabled={!user}>Enroll</button>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'my-courses' && (
        <div className="grid">
          {enrolledCourses.length > 0 ? enrolledCourses.map(item => (
            <div key={item.courseId._id} className="card">
              <h4>{item.courseId.title}</h4>
              <p>Progress: <b>{item.progressPercent}%</b></p>
              <button onClick={() => startLearning(item.courseId.slug)} style={{ width: '100%' }}>Continue</button>
            </div>
          )) : <p>No courses yet.</p>}
        </div>
      )}

      {activeTab === 'learning' && selectedCourse && (
        <div className="grid" style={{ gridTemplateColumns: 'minmax(200px, 1fr) 2fr' }}>
          <div className="card">
            <h3>Curriculum</h3>
            {selectedCourse.sections.map((section: any) => (
              <div key={section._id}>
                <h5 style={{ margin: '0.5rem 0' }}>{section.title}</h5>
                {section.lessons.map((ls: any) => (
                  <div
                    key={ls._id}
                    onClick={() => loadLesson(ls._id)}
                    style={{ cursor: 'pointer', padding: '0.3rem', fontSize: '0.9rem', color: selectedLesson?._id === ls._id ? '#2563eb' : 'inherit', borderLeft: '2px solid #ddd' }}
                  >
                    {ls.type === 'video' ? '📺' : '📄'} {ls.title}
                  </div>
                ))}
              </div>
            ))}
          </div>
          <div className="card">
            {selectedLesson ? (
              <>
                <h3>{selectedLesson.title}</h3>
                {selectedLesson.type === 'video' ? (
                  <div style={{ background: '#000', color: '#fff', height: 250, display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 8 }}>
                    {selectedLesson.videoUrl ? <iframe width="100%" height="100%" src={selectedLesson.videoUrl} title="Video" frameBorder="0" allowFullScreen></iframe> : 'Loading Video...'}
                  </div>
                ) : (
                  <div style={{ padding: '1rem', background: '#fefefe', border: '1px solid #eee' }}>{selectedLesson.content}</div>
                )}
                <button onClick={() => markLessonComplete(selectedLesson._id)} style={{ marginTop: '1rem', background: '#10b981' }}>Mark as Completed</button>
              </>
            ) : <p>Select a lesson to start.</p>}
          </div>
        </div>
      )}

      {activeTab === 'cart' && (
        <div className="grid">
          <div className="card">
            <h3>Cart</h3>
            {cart && cart.items.length > 0 ? (
              <>
                {cart.items.map((item: any) => (
                  <div key={item._id} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                    <span>{item.courseId.title}</span>
                    <b>{item.courseId.price.toLocaleString()}đ</b>
                  </div>
                ))}
                <hr />
                <button onClick={checkout} style={{ width: '100%', background: '#10b981' }}>Pay with VNPay (Mock)</button>
              </>
            ) : <p>Cart is empty</p>}
          </div>
          <div className="card">
            <h3>Order History</h3>
            {orders.map(order => (
              <div key={order._id} style={{ marginBottom: '0.5rem', fontSize: '0.8rem' }}>
                #{order._id.slice(-6)} • <b>{order.status}</b> • {order.totalAmount.toLocaleString()}đ
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'flashcards' && (
        <div className="grid">
          {decks.map(deck => (
            <div key={deck._id} className="card">
              <h4>{deck.title}</h4>
              <p>{deck.level} • {deck.totalCards} cards</p>
              <button onClick={() => startReview(deck._id)} style={{ width: '100%' }}>Start Review</button>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'review' && reviewCards[currentCardIndex] && (
        <div className="card" style={{ maxWidth: 400, margin: '2rem auto', textAlign: 'center' }}>
          <p>Card {currentCardIndex + 1} / {reviewCards.length}</p>
          <div style={{ fontSize: '2rem', margin: '2rem 0', minHeight: '4rem' }}>
            {showAnswer ? reviewCards[currentCardIndex].back : reviewCards[currentCardIndex].front}
          </div>
          {showAnswer && <p style={{ color: '#666' }}><i>{reviewCards[currentCardIndex].example}</i></p>}

          {!showAnswer ? (
            <button onClick={() => setShowAnswer(true)} style={{ width: '100%' }}>Show Answer</button>
          ) : (
            <div style={{ display: 'flex', gap: '0.2rem' }}>
              {[1, 2, 3, 4, 5].map(q => (
                <button key={q} onClick={() => submitCardResult(q)} style={{ flex: 1, background: q > 3 ? '#10b981' : '#f59e0b' }}>{q}</button>
              ))}
            </div>
          )}
        </div>
      )}

      <div className="card" style={{ marginTop: '1rem', padding: '0.5rem' }}>
        <h5 style={{ margin: 0 }}>Logs</h5>
        <pre style={{ margin: 0, padding: '0.5rem', maxHeight: 100 }}>{logs.join('\n')}</pre>
      </div>

      <style>{`
          .inactive { background: #64748b !important; }
      `}</style>
    </div>
  );
};

export default App;
