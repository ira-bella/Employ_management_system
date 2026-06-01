import { Link, useNavigate } from "react-router-dom";

function Navbar() {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("token"); 
    navigate("/login"); 
  };

  return (
    <nav className="bg-gray-900 text-white shadow-md">
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">


        <div className="text-xl font-bold text-blue-400">
          PayMaster HR
        </div>

        
        <div className="flex items-center space-x-6 text-sm font-medium">

          <Link to="/Dashboard" className="hover:text-blue-400 hidden sm:block">
            Dashboard
          </Link>

          <Link to="/Employees" className="hover:text-blue-400 hidden sm:block">
            Employees
          </Link>

          <Link to="/Department" className="hover:text-blue-400 hidden sm:block">
            Departments
          </Link>

          <Link to="/salaries" className="hover:text-blue-400 hidden sm:block">
            Payroll
          </Link>

          <Link to="/Report" className="hover:text-blue-400 hidden sm:block">
            Reports
          </Link>

          
          <button
            onClick={handleLogout}
            className="bg-red-500 hover:bg-red-600 px-4 py-2 rounded-lg text-sm transition"
          >
            Logout
          </button>

        </div>
      </div>
    </nav>
  );
}

export default Navbar;