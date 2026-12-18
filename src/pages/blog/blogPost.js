import axios from "axios";
import { API_URL } from "../../data/site";

export const getPosts = async () => {
  const { data } = await axios.get(`${API_URL}/api/post`);
  return data.data || [];
};

// Avval serverdagi maxsus endpointdan faqat bitta maqola so'raladi.
// Agar server hali eski versiyada bo'lsa (endpoint yo'q → 404 HTML),
// barcha maqolalar ichidan slug bo'yicha qidiriladi.
export const getPostBySlug = async (slug) => {
  try {
    const { data } = await axios.get(
      `${API_URL}/api/post/${encodeURIComponent(slug)}`,
    );
    return data.data ?? null;
  } catch (error) {
    const res = error.response;

    // Yangi server: maqola haqiqatan ham yo'q (JSON javob)
    if (res?.status === 404 && res.data && typeof res.data === "object") {
      return null;
    }

    // Eski server yoki endpoint mavjud emas — ro'yxatdan qidiramiz
    if (res?.status === 404) {
      const { data } = await axios.get(`${API_URL}/api/post`);
      return (data.data || []).find((item) => item.sluge === slug) ?? null;
    }

    throw error;
  }
};
