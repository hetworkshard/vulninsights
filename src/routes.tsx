import { createBrowserRouter } from "react-router-dom";
import { Layout } from "./components/layout/Layout";
import Home from "./pages/Home";
import Blogs from "./pages/Blogs";
import Tools from "./pages/Tools";
import BlogReader from "./pages/BlogReader";
import AdminBlogManager from "./pages/AdminBlogManager";
import About from "./pages/About";
import NotFound from "./pages/NotFound";
import { PrivateRoute } from "./components/PrivateRoute"; // <--- import

const routes = [
  {
    path: "/",
    element: <Layout />,
    children: [
      {
        index: true,
        element: <Home />,
      },
      // {
      //   element: <PrivateRoute />, // <--- wrapper for private routes
      //   children: [
      //     {
      //       path: "admin/add-post",
      //       element: <AdminBlogManager />,
      //     },
      //   ],
      // },
      {
        path: "blogs",
        element: <Blogs />,
      },
      {
        path: "tools",
        element: <Tools />,
      },
      {
        path: "admin/add-post",
        element: <AdminBlogManager />,
      },
      {
        path: "blogs/:slug",
        element: <BlogReader />,
      },
      {
        path: "about",
        element: <About />,
      },
      {
        path: "*",
        element: <NotFound />,
      },
    ],
  },
];

export const router = createBrowserRouter(routes);
