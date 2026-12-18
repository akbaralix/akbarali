import { lazy, Suspense } from "react";
import { Routes, Route } from "react-router-dom";
import Home from "../pages/home/home";

// Asosiy sahifadan boshqalari kerak bo'lganda yuklanadi.
// Ayniqsa Admin (Quill editor) endi umumiy bundle'ga tushmaydi.
const About = lazy(() => import("../pages/about/about"));
const Projects = lazy(() => import("../pages/projects/projects"));
const Blog = lazy(() => import("../pages/blog/blog"));
const BlogPostDetail = lazy(() => import("../pages/blog/BlogPostDetail"));
const Contact = lazy(() => import("../pages/contact/contact"));
const Admin = lazy(() => import("../pages/Admin/admin"));
const NotFound = lazy(() => import("../pages/NotFound"));

function PageFallback() {
  return (
    <div className="state-box" aria-busy="true">
      <div className="spinner" />
    </div>
  );
}

function AppRoutes() {
  return (
    <Suspense fallback={<PageFallback />}>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/haqimda" element={<About />} />
        <Route path="/loyihalar" element={<Projects />} />
        <Route path="/blog" element={<Blog />} />
        <Route path="/blog/:slug" element={<BlogPostDetail />} />
        <Route path="/aloqa" element={<Contact />} />
        <Route path="/admin" element={<Admin />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  );
}

export default AppRoutes;
