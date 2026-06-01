import { useEffect, useState } from "react";
import API from "../api/axios.js";
import { 
  FileText, Download, Calendar, DollarSign, Users, 
  Building, TrendingUp, Printer, Filter, BarChart3,
  Clock, ChevronDown, Eye, FileBarChart, CalendarDays,
  CalendarRange, ListFilter, AlertCircle
} from "lucide-react";

function Reports() {
    const [reportType, setReportType] = useState("daily");
    const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
    const [selectedWeek, setSelectedWeek] = useState("");
    const [selectedMonth, setSelectedMonth] = useState(new Date().toISOString().slice(0, 7));
    const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
    const [selectedDepartment, setSelectedDepartment] = useState("");
    
    const [employees, setEmployees] = useState([]);
    const [salaries, setSalaries] = useState([]);
    const [departments, setDepartments] = useState([]);
    const [loading, setLoading] = useState(false);
    const [activeTab, setActiveTab] = useState("salary");

    const fetchData = async () => {
        setLoading(true);
        try {
            const [empRes, salRes, deptRes] = await Promise.all([
                API.get("/employees"),
                API.get("/salaries"),
                API.get("/departments")
            ]);
            setEmployees(empRes.data.employees || []);
            setSalaries(salRes.data.salaries || []);
            setDepartments(deptRes.data.departments || []);
        } catch (error) {
            console.error("Error fetching data:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    // Get week number from date
    const getWeekNumber = (date) => {
        const d = new Date(date);
        const yearStart = new Date(d.getFullYear(), 0, 1);
        const weekNum = Math.ceil((((d - yearStart) / 86400000) + yearStart.getDay() + 1) / 7);
        return `${d.getFullYear()}-W${weekNum}`;
    };

    // Generate weeks for dropdown
    const getAvailableWeeks = () => {
        const weeks = new Set();
        salaries.forEach(salary => {
            if (salary.createdAt) {
                weeks.add(getWeekNumber(salary.createdAt));
            }
        });
        return Array.from(weeks).sort();
    };

    // Filter data based on report type and date
    const getFilteredSalaries = () => {
        let filtered = [...salaries];
        
        if (reportType === "daily") {
            filtered = filtered.filter(s => {
                const salaryDate = new Date(s.createdAt || s.monthOfPayment);
                return salaryDate.toISOString().split('T')[0] === selectedDate;
            });
        } else if (reportType === "weekly") {
            filtered = filtered.filter(s => {
                const salaryDate = new Date(s.createdAt || s.monthOfPayment);
                return getWeekNumber(salaryDate) === selectedWeek;
            });
        } else if (reportType === "monthly") {
            filtered = filtered.filter(s => {
                const salaryDate = new Date(s.createdAt || s.monthOfPayment);
                const monthMatch = `${salaryDate.getFullYear()}-${String(salaryDate.getMonth() + 1).padStart(2, '0')}` === selectedMonth;
                return monthMatch;
            });
        }
        
        if (selectedDepartment) {
            filtered = filtered.filter(s => 
                s.employeeId?.departmentId?._id === selectedDepartment
            );
        }
        
        return filtered;
    };

    const getFilteredEmployees = () => {
        let filtered = [...employees];
        
        if (reportType === "daily") {
            filtered = filtered.filter(e => {
                const hireDate = new Date(e.hiredDate);
                return hireDate.toISOString().split('T')[0] === selectedDate;
            });
        } else if (reportType === "weekly") {
            filtered = filtered.filter(e => {
                const hireDate = new Date(e.hiredDate);
                return getWeekNumber(hireDate) === selectedWeek;
            });
        } else if (reportType === "monthly") {
            filtered = filtered.filter(e => {
                const hireDate = new Date(e.hiredDate);
                const monthMatch = `${hireDate.getFullYear()}-${String(hireDate.getMonth() + 1).padStart(2, '0')}` === selectedMonth;
                return monthMatch;
            });
        }
        
        if (selectedDepartment) {
            filtered = filtered.filter(e => e.departmentId?._id === selectedDepartment);
        }
        
        return filtered;
    };

    const filteredSalaries = getFilteredSalaries();
    const filteredEmployees = getFilteredEmployees();

    // Calculations for current period
    const totalGross = filteredSalaries.reduce((sum, s) => sum + (s.grossSalary || 0), 0);
    const totalNet = filteredSalaries.reduce((sum, s) => sum + (s.netSalary || 0), 0);
    const totalDeductions = filteredSalaries.reduce((sum, s) => sum + (s.totalDeductions || 0), 0);
    const averageSalary = filteredEmployees.length > 0 ? totalNet / filteredEmployees.length : 0;

    // Department-wise salary for current period
    const departmentSalary = departments.map(dept => ({
        name: dept.departmentName,
        totalSalary: filteredSalaries
            .filter(s => s.employeeId?.departmentId?._id === dept._id)
            .reduce((sum, s) => sum + (s.netSalary || 0), 0),
        employeeCount: filteredEmployees.filter(e => e.departmentId?._id === dept._id).length
    })).filter(dept => dept.employeeCount > 0);

    // Daily statistics
    const dailyStats = {
        newEmployees: filteredEmployees.filter(e => new Date(e.hiredDate).toISOString().split('T')[0] === selectedDate).length,
        salaryPayments: filteredSalaries.length,
        totalPayout: totalNet
    };

    // Weekly statistics
    const weeklyStats = {
        weeksData: getAvailableWeeks().map(week => ({
            week,
            totalSalary: salaries.filter(s => getWeekNumber(s.createdAt || s.monthOfPayment) === week)
                .reduce((sum, s) => sum + (s.netSalary || 0), 0),
            employeeCount: employees.filter(e => getWeekNumber(e.hiredDate) === week).length
        }))
    };

    // Monthly statistics
    const monthlyStats = {
        currentMonth: new Date(selectedMonth).toLocaleString('default', { month: 'long', year: 'numeric' }),
        totalSalary: totalNet,
        totalEmployees: filteredEmployees.length,
        departmentsActive: departmentSalary.length
    };

    const handlePrint = () => {
        window.print();
    };

    const handleExport = () => {
        let data = [];
        if (activeTab === "salary") {
            data = filteredSalaries.map(s => ({
                "Employee": `${s.employeeId?.firstName} ${s.employeeId?.lastName}`,
                "Department": s.employeeId?.departmentId?.departmentName,
                "Gross Salary": s.grossSalary,
                "Deductions": s.totalDeductions,
                "Net Salary": s.netSalary,
                "Date": s.monthOfPayment
            }));
        } else {
            data = filteredEmployees.map(e => ({
                "Employee Number": e.employeeNumber,
                "Name": `${e.firstName} ${e.lastName}`,
                "Department": e.departmentId?.departmentName,
                "Position": e.position,
                "Gender": e.gender,
                "Hired Date": new Date(e.hiredDate).toLocaleDateString()
            }));
        }
        
        console.log("Export data:", data);
        alert(`Exporting ${data.length} records to CSV/Excel`);
    };

    const getReportTitle = () => {
        if (reportType === "daily") {
            return `Daily Report - ${new Date(selectedDate).toLocaleDateString()}`;
        } else if (reportType === "weekly") {
            return `Weekly Report - Week ${selectedWeek}`;
        } else {
            return `Monthly Report - ${new Date(selectedMonth).toLocaleString('default', { month: 'long', year: 'numeric' })}`;
        }
    };

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <div className="bg-white border-b border-gray-200 shadow-sm print:shadow-none">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
                    <div className="flex justify-between items-center">
                        <div>
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-gray-100 rounded-lg">
                                    <FileBarChart className="h-6 w-6 text-gray-600" />
                                </div>
                                <div>
                                    <h1 className="text-3xl font-bold text-gray-900">Reports Dashboard</h1>
                                    <p className="text-gray-500 mt-1">Daily, Weekly & Monthly Reports</p>
                                </div>
                            </div>
                        </div>
                        <div className="flex gap-3 print:hidden">
                            <button
                                onClick={handlePrint}
                                className="flex items-center gap-2 border border-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-50 transition"
                            >
                                <Printer size={18} />
                                Print
                            </button>
                            <button
                                onClick={handleExport}
                                className="flex items-center gap-2 bg-gray-800 text-white px-4 py-2 rounded-lg hover:bg-gray-900 transition"
                            >
                                <Download size={18} />
                                Export
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Report Type Tabs */}
                <div className="flex gap-2 mb-6 print:hidden">
                    <button
                        onClick={() => setReportType("daily")}
                        className={`flex items-center gap-2 px-4 py-2 rounded-lg transition ${
                            reportType === "daily" 
                                ? "bg-gray-800 text-white" 
                                : "bg-white border border-gray-200 text-gray-700 hover:bg-gray-50"
                        }`}
                    >
                        <CalendarDays size={18} />
                        Daily Report
                    </button>
                    <button
                        onClick={() => setReportType("weekly")}
                        className={`flex items-center gap-2 px-4 py-2 rounded-lg transition ${
                            reportType === "weekly" 
                                ? "bg-gray-800 text-white" 
                                : "bg-white border border-gray-200 text-gray-700 hover:bg-gray-50"
                        }`}
                    >
                        <CalendarRange size={18} />
                        Weekly Report
                    </button>
                    <button
                        onClick={() => setReportType("monthly")}
                        className={`flex items-center gap-2 px-4 py-2 rounded-lg transition ${
                            reportType === "monthly" 
                                ? "bg-gray-800 text-white" 
                                : "bg-white border border-gray-200 text-gray-700 hover:bg-gray-50"
                        }`}
                    >
                        <Calendar size={18} />
                        Monthly Report
                    </button>
                </div>

                {/* Filters */}
                <div className="bg-white rounded-lg border border-gray-200 p-6 mb-6 print:hidden">
                    <div className="flex items-center gap-2 mb-4">
                        <Filter size={18} className="text-gray-500" />
                        <h3 className="font-semibold text-gray-900">Filter Options</h3>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        {reportType === "daily" && (
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Select Date</label>
                                <input 
                                    type="date"
                                    value={selectedDate}
                                    onChange={(e) => setSelectedDate(e.target.value)}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-400"
                                />
                            </div>
                        )}
                        
                        {reportType === "weekly" && (
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Select Week</label>
                                <select 
                                    value={selectedWeek}
                                    onChange={(e) => setSelectedWeek(e.target.value)}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-400"
                                >
                                    <option value="">Select Week</option>
                                    {getAvailableWeeks().map(week => (
                                        <option key={week} value={week}>{week}</option>
                                    ))}
                                </select>
                            </div>
                        )}
                        
                        {reportType === "monthly" && (
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Select Month</label>
                                <input 
                                    type="month"
                                    value={selectedMonth}
                                    onChange={(e) => setSelectedMonth(e.target.value)}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-400"
                                />
                            </div>
                        )}
                        
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Department</label>
                            <select 
                                value={selectedDepartment}
                                onChange={(e) => setSelectedDepartment(e.target.value)}
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-400"
                            >
                                <option value="">All Departments</option>
                                {departments.map(dept => (
                                    <option key={dept._id} value={dept._id}>{dept.departmentName}</option>
                                ))}
                            </select>
                        </div>
                        
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Report Section</label>
                            <select 
                                value={activeTab}
                                onChange={(e) => setActiveTab(e.target.value)}
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-400"
                            >
                                <option value="salary">Salary Report</option>
                                <option value="employee">Employee Report</option>
                            </select>
                        </div>
                    </div>
                </div>

                {/* Report Header */}
                <div className="text-center mb-8 print:block hidden">
                    <h2 className="text-2xl font-bold text-gray-900">{getReportTitle()}</h2>
                    <p className="text-gray-600">Generated on: {new Date().toLocaleString()}</p>
                </div>

                {/* Summary Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                    {reportType === "daily" && (
                        <>
                            <div className="bg-white rounded-lg border border-gray-200 p-4">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm text-gray-500">New Employees Today</p>
                                        <p className="text-2xl font-bold text-gray-900 mt-1">{dailyStats.newEmployees}</p>
                                    </div>
                                    <div className="p-3 bg-gray-100 rounded-lg">
                                        <Users size={24} className="text-gray-600" />
                                    </div>
                                </div>
                            </div>
                            <div className="bg-white rounded-lg border border-gray-200 p-4">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm text-gray-500">Salary Payments Today</p>
                                        <p className="text-2xl font-bold text-gray-900 mt-1">{dailyStats.salaryPayments}</p>
                                    </div>
                                    <div className="p-3 bg-gray-100 rounded-lg">
                                        <FileText size={24} className="text-gray-600" />
                                    </div>
                                </div>
                            </div>
                            <div className="bg-white rounded-lg border border-gray-200 p-4">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm text-gray-500">Today's Payout</p>
                                        <p className="text-2xl font-bold text-gray-900 mt-1">RWF {dailyStats.totalPayout.toLocaleString()}</p>
                                    </div>
                                    <div className="p-3 bg-gray-100 rounded-lg">
                                        <DollarSign size={24} className="text-gray-600" />
                                    </div>
                                </div>
                            </div>
                            <div className="bg-white rounded-lg border border-gray-200 p-4">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm text-gray-500">Active Departments</p>
                                        <p className="text-2xl font-bold text-gray-900 mt-1">{departmentSalary.length}</p>
                                    </div>
                                    <div className="p-3 bg-gray-100 rounded-lg">
                                        <Building size={24} className="text-gray-600" />
                                    </div>
                                </div>
                            </div>
                        </>
                    )}

                    {reportType === "weekly" && (
                        <>
                            <div className="bg-white rounded-lg border border-gray-200 p-4">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm text-gray-500">Week Total Salary</p>
                                        <p className="text-2xl font-bold text-gray-900 mt-1">RWF {totalNet.toLocaleString()}</p>
                                    </div>
                                    <div className="p-3 bg-gray-100 rounded-lg">
                                        <DollarSign size={24} className="text-gray-600" />
                                    </div>
                                </div>
                            </div>
                            <div className="bg-white rounded-lg border border-gray-200 p-4">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm text-gray-500">Week Transactions</p>
                                        <p className="text-2xl font-bold text-gray-900 mt-1">{filteredSalaries.length}</p>
                                    </div>
                                    <div className="p-3 bg-gray-100 rounded-lg">
                                        <FileBarChart size={24} className="text-gray-600" />
                                    </div>
                                </div>
                            </div>
                            <div className="bg-white rounded-lg border border-gray-200 p-4">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm text-gray-500">New Hires (Week)</p>
                                        <p className="text-2xl font-bold text-gray-900 mt-1">{filteredEmployees.length}</p>
                                    </div>
                                    <div className="p-3 bg-gray-100 rounded-lg">
                                        <Users size={24} className="text-gray-600" />
                                    </div>
                                </div>
                            </div>
                            <div className="bg-white rounded-lg border border-gray-200 p-4">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm text-gray-500">Avg Salary</p>
                                        <p className="text-2xl font-bold text-gray-900 mt-1">RWF {Math.round(averageSalary).toLocaleString()}</p>
                                    </div>
                                    <div className="p-3 bg-gray-100 rounded-lg">
                                        <TrendingUp size={24} className="text-gray-600" />
                                    </div>
                                </div>
                            </div>
                        </>
                    )}

                    {reportType === "monthly" && (
                        <>
                            <div className="bg-white rounded-lg border border-gray-200 p-4">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm text-gray-500">Monthly Total</p>
                                        <p className="text-2xl font-bold text-gray-900 mt-1">RWF {monthlyStats.totalSalary.toLocaleString()}</p>
                                    </div>
                                    <div className="p-3 bg-gray-100 rounded-lg">
                                        <DollarSign size={24} className="text-gray-600" />
                                    </div>
                                </div>
                            </div>
                            <div className="bg-white rounded-lg border border-gray-200 p-4">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm text-gray-500">Total Employees</p>
                                        <p className="text-2xl font-bold text-gray-900 mt-1">{monthlyStats.totalEmployees}</p>
                                    </div>
                                    <div className="p-3 bg-gray-100 rounded-lg">
                                        <Users size={24} className="text-gray-600" />
                                    </div>
                                </div>
                            </div>
                            <div className="bg-white rounded-lg border border-gray-200 p-4">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm text-gray-500">Active Departments</p>
                                        <p className="text-2xl font-bold text-gray-900 mt-1">{monthlyStats.departmentsActive}</p>
                                    </div>
                                    <div className="p-3 bg-gray-100 rounded-lg">
                                        <Building size={24} className="text-gray-600" />
                                    </div>
                                </div>
                            </div>
                            <div className="bg-white rounded-lg border border-gray-200 p-4">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm text-gray-500">Total Deductions</p>
                                        <p className="text-2xl font-bold text-gray-900 mt-1">RWF {totalDeductions.toLocaleString()}</p>
                                    </div>
                                    <div className="p-3 bg-gray-100 rounded-lg">
                                        <FileText size={24} className="text-gray-600" />
                                    </div>
                                </div>
                            </div>
                        </>
                    )}
                </div>

                {/* Department Summary */}
                {departmentSalary.length > 0 && (
                    <div className="bg-white rounded-lg border border-gray-200 p-6 mb-6">
                        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                            <Building size={20} />
                            Department-wise Summary for {reportType === "daily" ? new Date(selectedDate).toLocaleDateString() : reportType === "weekly" ? selectedWeek : new Date(selectedMonth).toLocaleString('default', { month: 'long', year: 'numeric' })}
                        </h3>
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Department</th>
                                        <th className="px-4 py-3 text-right text-sm font-medium text-gray-600">Employees</th>
                                        <th className="px-4 py-3 text-right text-sm font-medium text-gray-600">Total Salary</th>
                                        <th className="px-4 py-3 text-right text-sm font-medium text-gray-600">Average Salary</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200">
                                    {departmentSalary.map((dept, idx) => (
                                        <tr key={idx}>
                                            <td className="px-4 py-3 text-gray-900">{dept.name}</td>
                                            <td className="px-4 py-3 text-right text-gray-600">{dept.employeeCount}</td>
                                            <td className="px-4 py-3 text-right text-gray-900">RWF {dept.totalSalary.toLocaleString()}</td>
                                            <td className="px-4 py-3 text-right text-gray-600">RWF {Math.round(dept.totalSalary / dept.employeeCount).toLocaleString()}</td>
                                        </tr>
                                    ))}
                                </tbody>
                             </table>
                        </div>
                    </div>
                )}

                {/* Weekly Data Table */}
                {reportType === "weekly" && weeklyStats.weeksData.length > 0 && (
                    <div className="bg-white rounded-lg border border-gray-200 p-6 mb-6">
                        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                            <BarChart3 size={20} />
                            Weekly Overview
                        </h3>
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Week</th>
                                        <th className="px-4 py-3 text-right text-sm font-medium text-gray-600">Total Salary</th>
                                        <th className="px-4 py-3 text-right text-sm font-medium text-gray-600">New Employees</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200">
                                    {weeklyStats.weeksData.map((week, idx) => (
                                        <tr key={idx}>
                                            <td className="px-4 py-3 text-gray-900">{week.week}</td>
                                            <td className="px-4 py-3 text-right text-gray-900">RWF {week.totalSalary.toLocaleString()}</td>
                                            <td className="px-4 py-3 text-right text-gray-600">{week.employeeCount}</td>
                                        </tr>
                                    ))}
                                </tbody>
                             </table>
                        </div>
                    </div>
                )}

                {/* Main Report Table */}
                <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
                    <div className="px-6 py-4 bg-gray-50 border-b border-gray-200">
                        <h3 className="text-lg font-semibold text-gray-900">
                            {activeTab === "salary" ? "Salary Details" : "Employee Details"} - {getReportTitle()}
                        </h3>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-gray-50 border-b border-gray-200">
                                {activeTab === "salary" ? (
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Employee</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Department</th>
                                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Gross Salary</th>
                                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Deductions</th>
                                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Net Salary</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                                    </tr>
                                ) : (
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Emp #</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Department</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Position</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Gender</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Hired Date</th>
                                    </tr>
                                )}
                            </thead>
                            <tbody className="divide-y divide-gray-200">
                                {loading ? (
                                    <tr>
                                        <td colSpan="6" className="px-6 py-8 text-center text-gray-500">Loading...</td>
                                    </tr>
                                ) : activeTab === "salary" && filteredSalaries.length > 0 ? (
                                    filteredSalaries.map((salary) => (
                                        <tr key={salary._id}>
                                            <td className="px-6 py-3 text-gray-900">
                                                {salary.employeeId?.firstName} {salary.employeeId?.lastName}
                                            </td>
                                            <td className="px-6 py-3 text-gray-600">
                                                {salary.employeeId?.departmentId?.departmentName || "-"}
                                            </td>
                                            <td className="px-6 py-3 text-right text-gray-900">
                                                RWF {salary.grossSalary?.toLocaleString()}
                                            </td>
                                            <td className="px-6 py-3 text-right text-gray-600">
                                                RWF {salary.totalDeductions?.toLocaleString()}
                                            </td>
                                            <td className="px-6 py-3 text-right font-semibold text-gray-900">
                                                RWF {salary.netSalary?.toLocaleString()}
                                            </td>
                                            <td className="px-6 py-3 text-gray-500">{salary.monthOfPayment}</td>
                                        </tr>
                                    ))
                                ) : activeTab === "employee" && filteredEmployees.length > 0 ? (
                                    filteredEmployees.map((employee) => (
                                        <tr key={employee._id}>
                                            <td className="px-6 py-3 text-gray-900">{employee.employeeNumber}</td>
                                            <td className="px-6 py-3 text-gray-900">{employee.firstName} {employee.lastName}</td>
                                            <td className="px-6 py-3 text-gray-600">{employee.departmentId?.departmentName || "-"}</td>
                                            <td className="px-6 py-3 text-gray-600">{employee.position}</td>
                                            <td className="px-6 py-3 text-gray-600 capitalize">{employee.gender}</td>
                                            <td className="px-6 py-3 text-gray-500">{new Date(employee.hiredDate).toLocaleDateString()}</td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="6" className="px-6 py-12 text-center">
                                            <div className="flex flex-col items-center gap-2 text-gray-400">
                                                <AlertCircle size={48} className="text-gray-300" />
                                                <p>No data available for this period</p>
                                                <p className="text-sm">Try selecting a different date range</p>
                                            </div>
                                         </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Footer Note for Print */}
                <div className="mt-8 text-center text-gray-400 text-sm print:block hidden">
                    <p>This is a computer-generated document. No signature required.</p>
                    <p>Generated on: {new Date().toLocaleString()}</p>
                </div>
            </div>
        </div>
    );
}

export default Reports;