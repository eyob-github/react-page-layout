import Header from "../components/Header";
import Sidebar from "../components/Sidebar";
import Footer from "../components/Footer";

export default function MainLayout({ children }) {
  return (
    <div className="app-layout">
      <Header />

      <div className="layout-body">
        <Sidebar />

        <main className="main-content">{children}</main>
      </div>

      <Footer />
    </div>
  );
}
