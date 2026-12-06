import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

export default function PostsPage() {
  const { user, isAuthenticated, logout, canModifyPost } = useAuth();

  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const fetchPosts = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/posts');
      setPosts(Array.isArray(res.data) ? res.data : res.data.data || []);
    } catch {
      setError('تعذر جلب المقالات من الخادم.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  const resetForm = () => {
    setTitle('');
    setContent('');
    setEditingId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) return;
    setSubmitting(true);
    setError('');
    try {
      if (editingId) {
        await api.put(`/posts/${editingId}`, { title, content });
      } else {
        await api.post('/posts', { title, content });
      }
      resetForm();
      await fetchPosts();
    } catch (err) {
      setError(err.response?.data?.message || 'لم يتم حفظ المقال، تحقق من الصلاحيات.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (post) => {
    setEditingId(post.id);
    setTitle(post.title);
    setContent(post.content);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (postId) => {
    setError('');
    try {
      await api.delete(`/posts/${postId}`);
      if (editingId === postId) resetForm();
      await fetchPosts();
    } catch (err) {
      setError(err.response?.data?.message || 'غير مسموح لك بحذف هذا المقال.');
    }
  };

  return (
    <div dir="rtl" style={{ maxWidth: 760, margin: '24px auto', padding: 16 }}>
      <header
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          paddingBottom: 14,
          marginBottom: 20,
          borderBottom: '1px solid #444',
          flexWrap: 'wrap',
          gap: 10,
        }}
      >
        <h1 style={{ margin: 0 }}>إدارة المقالات</h1>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          {isAuthenticated ? (
            <>
              <span>
                مرحباً، <strong>{user.name}</strong> ({user.role === 'admin' ? 'مدير' : 'مستخدم'})
              </span>
              <button onClick={logout} style={{ padding: '6px 12px', cursor: 'pointer' }}>
                تسجيل الخروج
              </button>
            </>
          ) : (
            <>
              <Link to="/login">تسجيل الدخول</Link>
              <Link to="/register">إنشاء حساب</Link>
            </>
          )}
        </div>
      </header>

      {error && <p style={{ color: '#ff6b6b', marginBottom: 14 }}>{error}</p>}

      {isAuthenticated ? (
        <form
          onSubmit={handleSubmit}
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 10,
            padding: 16,
            border: '1px solid #444',
            borderRadius: 8,
            marginBottom: 24,
          }}
        >
          <h3 style={{ margin: 0 }}>{editingId ? 'تعديل مقال' : 'إضافة مقال جديد'}</h3>
          <input
            type="text"
            placeholder="عنوان المقال"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            style={{ padding: 10 }}
          />
          <textarea
            placeholder="محتوى المقال"
            rows={4}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            required
            style={{ padding: 10 }}
          />
          <div style={{ display: 'flex', gap: 10 }}>
            <button type="submit" disabled={submitting} style={{ padding: '8px 16px', cursor: 'pointer' }}>
              {submitting ? 'جاري الحفظ...' : editingId ? 'حفظ التعديل' : 'إضافة مقال'}
            </button>
            {editingId && (
              <button type="button" onClick={resetForm} style={{ padding: '8px 14px', cursor: 'pointer' }}>
                إلغاء
              </button>
            )}
          </div>
        </form>
      ) : (
        <div style={{ padding: 14, border: '1px dashed #666', borderRadius: 8, marginBottom: 24 }}>
          لإضافة مقال جديد أو تعديل/حذف مقالاتك، يرجى <Link to="/login">تسجيل الدخول</Link>.
        </div>
      )}

      <h2>قائمة المقالات ({posts.length})</h2>
      {loading ? (
        <p>جاري التحميل...</p>
      ) : posts.length === 0 ? (
        <p>لا توجد مقالات حالياً.</p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {posts.map((post) => (
            <article
              key={post.id}
              style={{ padding: 16, border: '1px solid #444', borderRadius: 8 }}
            >
              <h3 style={{ marginTop: 0 }}>{post.title}</h3>
              <p style={{ whiteSpace: 'pre-line' }}>{post.content}</p>
              <small style={{ color: '#aaa', display: 'block', marginBottom: 10 }}>
                الكاتب: {post.user?.name || 'غير محدد'}
              </small>

              {canModifyPost(post) && (
                <div style={{ display: 'flex', gap: 10 }}>
                  <button onClick={() => handleEdit(post)} style={{ padding: '6px 12px', cursor: 'pointer' }}>
                    تعديل
                  </button>
                  <button onClick={() => handleDelete(post.id)} style={{ padding: '6px 12px', cursor: 'pointer' }}>
                    حذف
                  </button>
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}