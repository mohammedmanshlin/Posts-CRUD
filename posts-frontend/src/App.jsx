import { useEffect, useState } from "react";

const API_URL = "http://127.0.0.1:8000/api/posts";

export default function App() {
  const [posts, setPosts] = useState([]);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);

  // 1. عرض كل المقالات (Read)
  const fetchPosts = async () => {
    setLoading(true);
    try {
      const res = await fetch(API_URL);
      const data = await res.json();
      setPosts(data);
    } catch (error) {
      console.error("خطأ في جلب المقالات:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  // تفريغ حقول النموذج
  const resetForm = () => {
    setTitle("");
    setContent("");
    setEditingId(null);
  };

  // 2. إضافة مقال جديد أو حفظ التعديل (Create / Update)
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) {
      alert("الرجاء إدخال عنوان ومحتوى المقال");
      return;
    }

    const isEditing = editingId !== null;
    const url = isEditing ? `${API_URL}/${editingId}` : API_URL;
    const method = isEditing ? "PUT" : "POST";

    try {
      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({ title, content }),
      });

      if (res.ok) {
        await fetchPosts();
        resetForm();
      }
    } catch (error) {
      console.error("خطأ في حفظ المقال:", error);
    }
  };

  // تجهيز المقال للتعديل
  const handleEdit = (post) => {
    setEditingId(post.id);
    setTitle(post.title);
    setContent(post.content);
  };

  // 3. حذف مقال (Delete)
  const handleDelete = async (id) => {
    if (!window.confirm("هل أنت متأكد من حذف هذا المقال؟")) return;

    try {
      const res = await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
        headers: { Accept: "application/json" },
      });

      if (res.ok) {
        setPosts((prev) => prev.filter((post) => post.id !== id));
      }
    } catch (error) {
      console.error("خطأ في حذف المقال:", error);
    }
  };

  return (
    <div style={{ maxWidth: "700px", margin: "2rem auto", padding: "1rem", fontFamily: "sans-serif" }} dir="rtl">
      <h2 style={{ textAlign: "center" }}>إدارة المقالات </h2>

      {/* نموذج الإضافة والتعديل */}
      <form onSubmit={handleSubmit} style={{ marginBottom: "2rem", padding: "1rem", border: "1px solid #ccc", borderRadius: "8px" }}>
        <div style={{ marginBottom: "0.75rem" }}>
          <input
            type="text"
            placeholder="عنوان المقال"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            style={{ width: "100%", padding: "0.6rem", boxSizing: "border-box" }}
          />
        </div>

        <div style={{ marginBottom: "0.75rem" }}>
          <textarea
            placeholder="محتوى المقال"
            rows="4"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            style={{ width: "100%", padding: "0.6rem", boxSizing: "border-box" }}
          />
        </div>

        <button type="submit" style={{ padding: "0.5rem 1.2rem", cursor: "pointer", marginLeft: "0.5rem" }}>
          {editingId ? "حفظ التعديل" : "إضافة مقال"}
        </button>

        {editingId && (
          <button type="button" onClick={resetForm} style={{ padding: "0.5rem 1.2rem", cursor: "pointer" }}>
            إلغاء التعديل
          </button>
        )}
      </form>

      {/* قائمة المقالات */}
      <h3>قائمة المقالات ({posts.length})</h3>
      {loading ? (
        <p>جاري التحميل...</p>
      ) : posts.length === 0 ? (
        <p>لا توجد مقالات حالياً. أضف أول مقال من الأعلى!</p>
      ) : (
        posts.map((post) => (
          <div
            key={post.id}
            style={{
              border: "1px solid #ddd",
              padding: "1rem",
              marginBottom: "1rem",
              borderRadius: "8px",
            }}
          >
            <h4 style={{ margin: "0 0 0.5rem 0" }}>{post.title}</h4>
            <p style={{ margin: "0 0 1rem 0" }}>{post.content}</p>
            <button onClick={() => handleEdit(post)} style={{ padding: "0.4rem 0.9rem", marginLeft: "0.5rem", cursor: "pointer" }}>
              تعديل
            </button>
            <button onClick={() => handleDelete(post.id)} style={{ padding: "0.4rem 0.9rem", cursor: "pointer" }}>
              حذف
            </button>
          </div>
        ))
      )}
    </div>
  );
}