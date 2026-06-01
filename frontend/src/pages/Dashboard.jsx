import { useEffect, useState } from "react";
import API from "../api/axios.js";
import { 
  Users, Building, DollarSign, TrendingUp, Calendar, 
  UserPlus, Briefcase, Wallet, Activity, Clock, 
  ArrowUp, ArrowDown, Eye, MoreHorizontal, RefreshCw
} from "lucide-react";

function Dashboard() {
    const [dashboardData, setDashboardData] = useState({
        totalEmployees: 0,
        totalDepartments: 0,
        totalSalaryPayout: 0,
        averageSalary: 0,
        currentMonthSalary: 0,
        recentEmployees: [],
        recentSalaries: [],
        departmentStats: [],
        genderStats: { male: 0, female: 0 }
    });
    const [loading, setLoading] = useState(true);

    const fetchDashboardData = async () => {
        setLoading(true);
        try {
    
            const [employeesRes, departmentsRes, salariesRes] = await Promise.all([
                API.get("/employees"),
                API.get("/departments"),
                API.get("/salaries")
            ]);

            const employees = employeesRes.data.employees || [];
            const departments = departmentsRes.data.departments || [];
            const salaries = salariesRes.data.salaries || [];

            // Calculate statistics
            const totalSalaryPayout = salaries.reduce((sum, s) => sum + (s.netSalary || 0), 0);
            const averageSalary = employees.length > 0 ? totalSalaryPayout / employees.length : 0;
            
            // Current month salaries (based on monthOfPayment)
            const currentMonth = new Date().toLocaleString('default', { month: 'long', year: 'numeric' });
            const currentMonthSalary = salaries
                .filter(s => s.monthOfPayment === currentMonth)
                .reduce((sum, s) => sum + (s.netSalary || 0), 0);

            // Recent employees (last 5)
            const recentEmployees = [...employees].reverse().slice(0, 5);
            
            // Recent salaries (last 5)
            const recentSalaries = [...salaries].reverse().slice(0, 5);

            // Department statistics
            const departmentStats = departments.map(dept => ({
                name: dept.departmentName,
                code: dept.departmentCode,
                employeeCount: employees.filter(e => e.departmentId?._id === dept._id).length,
                totalSalary: salaries
                    .filter(s => s.employeeId?.departmentId?._id === dept._id)
                    .reduce((sum, s) => sum + (s.netSalary || 0), 0)
            }));

            // Gender statistics
            const maleCount = employees.filter(e => e.gender === 'male').length;
            const femaleCount = employees.filter(e => e.gender === 'female').length;

            setDashboardData({
                totalEmployees: employees.length,
                totalDepartments: departments.length,
                totalSalaryPayout,
                averageSalary,
                currentMonthSalary,
                recentEmployees,
                recentSalaries,
                departmentStats,
                genderStats: { male: maleCount, female: femaleCount }
            });

        } catch (error) {
            console.error("Dashboard fetch error:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDashboardData();
    }, []);

    // Format currency
    const formatCurrency = (amount) => {
        return `RWF ${amount.toLocaleString()}`;
    };

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <div className="bg-white border-b border-gray-200 shadow-sm">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
                    <div className="flex justify-between items-center">
                        <div>
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-gray-100 rounded-lg">
                                    <Activity className="h-6 w-6 text-gray-700" />
                                </div>
                                <div>
                                    <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
                                    <p className="text-gray-600 mt-1">Overview of your organization</p>
                                </div>
                            </div>
                        </div>
                        <button 
                            onClick={fetchDashboardData}
                            className="flex items-center gap-2 bg-gray-900 text-white px-4 py-2 rounded-lg hover:bg-gray-800 transition"
                        >
                            <RefreshCw size={18} />
                            Refresh
                        </button>
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Stats Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-600">Total Employees</p>
                                <p className="text-3xl font-bold text-gray-900 mt-2">{dashboardData.totalEmployees}</p>
                                <p className="text-xs text-gray-500 mt-1">Active workforce</p>
                            </div>
                            <div className="p-3 bg-blue-50 rounded-lg">
                                <Users className="h-8 w-8 text-blue-600" />
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-600">Total Departments</p>
                                <p className="text-3xl font-bold text-gray-900 mt-2">{dashboardData.totalDepartments}</p>
                                <p className="text-xs text-gray-500 mt-1">Organizational units</p>
                            </div>
                            <div className="p-3 bg-purple-50 rounded-lg">
                                <Building className="h-8 w-8 text-purple-600" />
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-600">Total Salary Payout</p>
                                <p className="text-2xl font-bold text-gray-900 mt-2">{formatCurrency(dashboardData.totalSalaryPayout)}</p>
                                <p className="text-xs text-green-600 mt-1">All time total</p>
                            </div>
                            <div className="p-3 bg-green-50 rounded-lg">
                                <DollarSign className="h-8 w-8 text-green-600" />
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-600">Average Salary</p>
                                <p className="text-2xl font-bold text-gray-900 mt-2">{formatCurrency(dashboardData.averageSalary)}</p>
                                <p className="text-xs text-gray-500 mt-1">Per employee</p>
                            </div>
                            <div className="p-3 bg-orange-50 rounded-lg">
                                <TrendingUp className="h-8 w-8 text-orange-600" />
                            </div>
                        </div>
                    </div>
                </div>

                
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                   
                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-lg font-semibold text-gray-900">Department Distribution</h3>
                            <Building className="h-5 w-5 text-gray-400" />
                        </div>
                        <div className="space-y-4">
                            {dashboardData.departmentStats.map((dept, idx) => (
                                <div key={idx} className="flex items-center justify-between">
                                    <div className="flex-1">
                                        <div className="flex justify-between mb-1">
                                            <span className="text-sm font-medium text-gray-700">{dept.name}</span>
                                            <span className="text-sm text-gray-600">{dept.employeeCount} employees</span>
                                        </div>
                                        <div className="w-full bg-gray-200 rounded-full h-2">
                                            <div 
                                                className="bg-gray-800 h-2 rounded-full transition-all duration-500"
                                                style={{ width: `${(dept.employeeCount / dashboardData.totalEmployees) * 100}%` }}
                                            ></div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    
                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-lg font-semibold text-gray-900">Gender Distribution</h3>
                            <Users className="h-5 w-5 text-gray-400" />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="text-center p-4 bg-blue-50 rounded-lg">
                                <p className="text-2xl font-bold text-blue-600">{dashboardData.genderStats.male}</p>
                                <p className="text-sm text-gray-600">Male Employees</p>
                                <div className="mt-2 w-full bg-gray-200 rounded-full h-2">
                                    <div 
                                        className="bg-blue-600 h-2 rounded-full"
                                        style={{ width: `${(dashboardData.genderStats.male / dashboardData.totalEmployees) * 100}%` }}
                                    ></div>
                                </div>
                            </div>
                            <div className="text-center p-4 bg-pink-50 rounded-lg">
                                <p className="text-2xl font-bold text-pink-600">{dashboardData.genderStats.female}</p>
                                <p className="text-sm text-gray-600">Female Employees</p>
                                <div className="mt-2 w-full bg-gray-200 rounded-full h-2">
                                    <div 
                                        className="bg-pink-600 h-2 rounded-full"
                                        style={{ width: `${(dashboardData.genderStats.female / dashboardData.totalEmployees) * 100}%` }}
                                    ></div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  
                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                        <div className="px-6 py-4 bg-gray-50 border-b border-gray-200">
                            <div className="flex items-center justify-between">
                                <h3 className="text-lg font-semibold text-gray-900">Recently Hired Employees</h3>
                                <UserPlus className="h-5 w-5 text-gray-400" />
                            </div>
                        </div>
                        <div className="divide-y divide-gray-200">
                            {dashboardData.recentEmployees.map((emp) => (
                                <div key={emp._id} className="px-6 py-4 hover:bg-gray-50 transition">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <p className="font-medium text-gray-900">{emp.firstName} {emp.lastName}</p>
                                            <p className="text-sm text-gray-500">{emp.position} • {emp.employeeNumber}</p>
                                        </div>
                                        <span className="text-xs text-gray-400 flex items-center gap-1">
                                            <Clock size={12} />
                                            {new Date(emp.hiredDate).toLocaleDateString()}
                                        </span>
                                    </div>
                                </div>
                            ))}
                            {dashboardData.recentEmployees.length === 0 && (
                                <div className="px-6 py-8 text-center text-gray-500">
                                    No employees found
                                </div>
                            )}
                        </div>
                    </div>

                    
                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                        <div className="px-6 py-4 bg-gray-50 border-b border-gray-200">
                            <div className="flex items-center justify-between">
                                <h3 className="text-lg font-semibold text-gray-900">Recent Salary Payments</h3>
                                <Wallet className="h-5 w-5 text-gray-400" />
                            </div>
                        </div>
                        <div className="divide-y divide-gray-200">
                            {dashboardData.recentSalaries.map((salary) => (
                                <div key={salary._id} className="px-6 py-4 hover:bg-gray-50 transition">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <p className="font-medium text-gray-900">
                                                {salary.employeeId?.firstName} {salary.employeeId?.lastName}
                                            </p>
                                            <p className="text-sm text-gray-500">{salary.monthOfPayment}</p>
                                        </div>
                                        <div className="text-right">
                                            <p className="font-semibold text-green-600">{formatCurrency(salary.netSalary)}</p>
                                            <p className="text-xs text-gray-400">Net salary</p>
                                        </div>
                                    </div>
                                </div>
                            ))}
                            {dashboardData.recentSalaries.length === 0 && (
                                <div className="px-6 py-8 text-center text-gray-500">
                                    No salary records found
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Dashboard;