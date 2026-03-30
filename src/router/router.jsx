import { createBrowserRouter, Navigate } from "react-router-dom";
import ClientLayout from "../components/layouts/ClientLayout";
import Login from "../views/auth/Login";
import Register from "../views/auth/Register";
import Home from "../views/client/Home";
import BooksPage from "../views/client/BooksPage";
import BookDetail from "../views/client/BookDetail";
import Cart from "../views/client/Cart";
import Checkout from "../views/client/Checkout";
import MyOrders from "../views/client/MyOrders";
import OrderDetail from "../views/client/OrderDetail";
import Profile from "../views/client/Profile";
import Settings from "../views/client/Settings";
import About from "../views/client/About";
import Contact from "../views/client/Contact";
import NotFound from "../views/NotFound";

const router = createBrowserRouter([
    { path: "/login",    element: <Login /> },
    { path: "/register", element: <Register /> },

    // Redirect old admin URLs to shop
    { path: "/",            element: <Navigate to="/shop" replace /> },
    { path: "/dashboard",   element: <Navigate to="/shop/settings" replace /> },
    { path: "/books",       element: <Navigate to="/shop/settings" replace /> },
    { path: "/categories",  element: <Navigate to="/shop/settings" replace /> },
    { path: "/orders",      element: <Navigate to="/shop/settings" replace /> },
    { path: "/users",       element: <Navigate to="/shop/settings" replace /> },

    {
        path: "/shop",
        element: <ClientLayout />,
        children: [
            { index: true,           element: <Home /> },
            { path: "books",         element: <BooksPage /> },
            { path: "books/:id",     element: <BookDetail /> },
            { path: "cart",          element: <Cart /> },
            { path: "checkout",      element: <Checkout /> },
            { path: "my-orders",     element: <MyOrders /> },
            { path: "my-orders/:id", element: <OrderDetail /> },
            { path: "profile",       element: <Profile /> },
            { path: "settings",      element: <Settings /> },
            { path: "about",         element: <About /> },
            { path: "contact",       element: <Contact /> },
        ]
    },

    { path: "*", element: <NotFound /> }
]);

export default router;
