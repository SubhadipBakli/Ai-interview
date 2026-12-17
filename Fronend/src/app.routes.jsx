import { createBrowserRouter } from "react-router";
import LoginComponent from "./features/auth/pages/login.jsx"
import RegisterComponent from "./features/auth/pages/register.jsx"
import LoadingComponent from "./features/auth/pages/loading.jsx"
import Protected from "./features/auth/components/protected.jsx"
import HomeComponent from "./features/interview/pages/home.jsx"
import InterviewComponent from "./features/interview/pages/interview.jsx"


export const router = createBrowserRouter([
    {
        path: "/login",
        element: <LoginComponent />
    },
    {
        path: "/register",
        element: <RegisterComponent />
    },
    {
        path: "/loading",
        element: <LoadingComponent />
    },
    {
        path: "/",
        element: <Protected><HomeComponent /></Protected>
    },
    {
        path:"/interview/:interviewId",
        element: <Protected><InterviewComponent /></Protected>
    }

])