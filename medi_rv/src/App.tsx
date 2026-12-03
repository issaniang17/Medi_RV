import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { Toaster } from "sonner";
import Home from "./pages/home";
import HomeDashboard from "./dashboard/HomeDashboard";
import AllDoctors from "./pages/all_doctors";
import DoctorDetail from "./pages/doctorDetail";
import { useEffect } from "react";
import AuthDashboard from "./dashboard/authDashboard";
import Login from "./pages/Auth/login";
import Register from "./pages/Auth/register";
import ResetPassword from "./pages/Auth/reset_password";
import DoctorRegister from "./pages/doctor/doctorRegister";
import PatientDashboard from "./dashboard/patientDashboard";
import Acceuil from "./pages/patient/acceuil";
import RendezVous from "./pages/patient/rendez_vous";
import BookAppointment from "./pages/patient/bookAppointment";
import Profil from "./pages/patient/profil";
import DoctorDashboard from "./pages/doctor/doctorDashboard";
import ViewAll from "./pages/doctor/viewAll";
import Disponibility from "./pages/doctor/disponibility";
import RvAction from "./pages/doctor/rvAction";
import FiltreRv from "./pages/doctor/filtreRv";
import DoctorServices from "./pages/doctor/services";
import AdminDashboard from "./pages/admin/adminDashbord";
import AdminHome from "./pages/admin/home";
import AllUsers from "./pages/admin/allUsers";
import AllAdminDoctors from "./pages/admin/allDoctors";
import Setting from "./pages/admin/setting";
import ProtectedRoute from "./components/auth/ProtectedRoute";
import AuthenticatedRoute from "./components/auth/AuthenticatedRoute";
import ChangePasswordPage from "./pages/Auth/change_password";
import SetNewPasswordPage from "./pages/Auth/set_new_password";
import FaqPage from "./pages/public/faq";
import PrivacyPage from "./pages/public/privacy";
import TermsPage from "./pages/public/terms";
import NotFoundPage from "./pages/public/notFound";

const App = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <>
      <Routes>
        <Route element={<HomeDashboard />}>
          <Route path="/" element={<Home />} />
          <Route path="/doctors" element={<AllDoctors />} />
          <Route path="/doctors/:id" element={<DoctorDetail />} />
          <Route path="/faq" element={<FaqPage />} />
          <Route path="/confidentialite" element={<PrivacyPage />} />
          <Route path="/cgu" element={<TermsPage />} />
        </Route>
        <Route path="/auth" element={<AuthDashboard />}>
          <Route path="login" element={<Login />} />
          <Route path="register" element={<Register />} />
          <Route path="change-password" element={<ResetPassword />} />
          <Route path="reset-password" element={<SetNewPasswordPage />} />
        </Route>

        <Route path="/doctor-applications/" element={<DoctorRegister />} />
        <Route element={<ProtectedRoute allowedRoles={["patient"]} />}>
          <Route path="/auth/me/" element={<PatientDashboard />}>
            <Route index element={<Navigate to="accueil" replace />} />
            <Route path="accueil" element={<Acceuil />} />
            <Route path="appointments" element={<RendezVous />} />
            <Route path="book/:doctorId" element={<BookAppointment />} />
            <Route path="profil" element={<Profil />} />
            <Route element={<AuthenticatedRoute />}>
              <Route
                path="account/password"
                element={<ChangePasswordPage />}
              />
            </Route>
          </Route>
        </Route>
        <Route element={<ProtectedRoute allowedRoles={["doctor"]} />}>
          <Route path="/doctor/dashboard/" element={<DoctorDashboard />}>
            <Route index element={<Navigate to={"view"} replace />} />
            <Route path="view" element={<ViewAll />} />
            <Route path="availabilities" element={<Disponibility />} />
            <Route path="services" element={<DoctorServices />} />
            <Route path="appointments" element={<RvAction />}>
              <Route index element={<Navigate to="all" replace />} />
              <Route path=":slug" element={<FiltreRv />} />
            </Route>
            <Route element={<AuthenticatedRoute />}>
          <Route path="account/password" element={<ChangePasswordPage />} />
        </Route>
          </Route>
        </Route>
        <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
          <Route path="/admin" element={<AdminDashboard />}>
            <Route index element={<Navigate to={"dashboard"} replace />} />
            <Route path="dashboard" element={<AdminHome />} />
            <Route path="users" element={<AllUsers />} />
            <Route path="doctors" element={<AllAdminDoctors />} />
            <Route path="setting" element={<Setting />} />
          </Route>
        </Route>
        
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
      <Toaster richColors position="top-center" />
    </>
  );
};

export default App;
