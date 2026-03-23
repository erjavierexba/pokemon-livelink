import { Outlet } from "react-router-dom"; 
import "./MainLayout.css";
import Header from "../../components/composite/Header/Header";

function MainLayout() {
  return (
    <div className="main-layout">
      <Header />

      <main className="main-layout__content">
        <Outlet />
      </main>
    </div>
  );
}

export default MainLayout;