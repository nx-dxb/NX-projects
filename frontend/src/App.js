import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Landing from "./pages/Landing";
import DashboardShell from "./components/DashboardShell";
import DashboardHome from "./pages/DashboardHome";
import MyBrand from "./pages/MyBrand";
import MyPdfs from "./pages/MyPdfs";
import NewPdf from "./pages/NewPdf";

function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<Landing />} />
                <Route element={<DashboardShell />}>
                    <Route path="/app" element={<DashboardHome />} />
                    <Route path="/app/brand" element={<MyBrand />} />
                    <Route path="/app/pdfs" element={<MyPdfs />} />
                    <Route path="/app/new" element={<NewPdf />} />
                    <Route path="/app/new/:id" element={<NewPdf />} />
                </Route>
                <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
        </BrowserRouter>
    );
}

export default App;
