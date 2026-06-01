import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import API from "../api/axios.js";
import { 
  DollarSign, TrendingUp, TrendingDown, Calendar, 
  Users, Search, Plus, Edit, Trash2, RefreshCw, 
  Wallet, Receipt, X
} from "lucide-react";

function Salary() {
    const [grossSalary, setGrossSalary] = useState('');
    const [totalDeductions, setTotalDeductions] = useState("");
    const [netSalary, setNetSalary] = useState("");
    const [monthOfPayment, setMonthOfPayment] = useState("");
    const [search, setSearch] = useState("");

    const [employees, setEmployees] = useState([]);
    const [salaries, setSalaries] = useState([]);
    const [employeeId, setEmployeeId] = useState("");
    const [editId, setEditId] = useState(null);
    const [showForm, setShowForm] = useState(false);
    const [message, setMessage] = useState({ type: '', text: '' });

    const fetchEmployees = async () => {
        try {
            const res = await API.get("/employees");
            setEmployees(res.data.employees || []);
        } catch (error) {
            console.log(error.message);
            alert(error.response?.data?.message || "failed to fetch employees");
        }
    }

    const fetchSalaries = async () => {
        try {
            const res = await API.get("/salaries");
            setSalaries(res.data.salaries || []);
        } catch (error) {
            console.log(error.message);
            alert(error.response?.data?.message || "failed to fetch salaries");
        }
    }

    useEffect(() => {
        fetchEmployees();
        fetchSalaries();
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!grossSalary || !totalDeductions || !netSalary || !monthOfPayment || !employeeId) {
            alert("all fields required");
            return;
        }

        const payload = { grossSalary, totalDeductions, netSalary, monthOfPayment, employeeId };

        try {
            if (editId) {
                const res = await API.put(`/salaries/${editId}`, payload);
                alert("salary updated successfully");
            } else {
                const res = await API.post("/salaries", payload);
                alert("created successfully");
            }

            setGrossSalary("");
            setTotalDeductions("");
            setNetSalary("");
            setMonthOfPayment("");
            setEmployeeId("");
            setEditId("");
            setShowForm(false);

            fetchSalaries("");
            fetchEmployees("");
        } catch (error) {
            console.log(error.message);
            alert(error.response?.data?.message || "failed operation");
        }
    }

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this salary record?')) {
            try {
                await API.delete(`/salaries/${id}`);
                fetchSalaries();
                alert("Salary record deleted successfully");
            } catch (error) {
                alert("Failed to delete salary record");
            }
        }
    }

    const handleEdit = (sala) => {
        setGrossSalary(sala.grossSalary);
        setTotalDeductions(sala.totalDeductions);
        setNetSalary(sala.netSalary);
        setMonthOfPayment(sala.monthOfPayment);
        setEmployeeId(sala.employeeId?._id);
        setEditId(sala._id);
        setShowForm(true);
    }

    const filteredSalary = salaries.filter((sala) => {
        const term = search.toLowerCase();
        return (
            String(sala.grossSalary || "").toLowerCase().includes(term) ||
            sala.monthOfPayment?.toLowerCase().includes(term)
        )
    })

    // Calculate totals
    const totalGross = salaries.reduce((sum, sala) => sum + (sala.grossSalary || 0), 0);
    const totalNet = salaries.reduce((sum, sala) => sum + (sala.netSalary || 0), 0);
    const totalDed = salaries.reduce((sum, sala) => sum + (sala.totalDeductions || 0), 0);

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <div className="bg-white border-b border-gray-200 shadow-sm">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
                    <div className="flex justify-between items-center">
                        <div>
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-gray-100 rounded-lg">
                                    <Wallet className="h-6 w-6 text-gray-600" />
                                </div>
                                <div>
                                    <h1 className="text-3xl font-bold text-gray-900">Salary Management</h1>
                                    <p className="text-gray-500 mt-1">Manage employee salary records</p>
                                </div>
                            </div>
                        </div>
                        <button
                            onClick={() => { setShowForm(!showForm); if (showForm) { setEditId(null); setGrossSalary(""); setTotalDeductions(""); setNetSalary(""); setMonthOfPayment(""); setEmployeeId(""); } }}
                            className="flex items-center gap-2 bg-gray-800 text-white px-4 py-2 rounded-lg hover:bg-gray-900 transition-all duration-200 shadow-sm"
                        >
                            {showForm ? <X size={20} /> : <Plus size={20} />}
                            {showForm ? "Cancel" : "Add Salary"}
                        </button>
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Form Section */}
                {showForm && (
                    <div className="bg-white rounded-xl shadow-md border border-gray-200 mb-8 overflow-hidden">
                        <div className="bg-gray-50 px-6 py-4 border-b border-gray-200">
                            <h2 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
                                {editId ? <Edit size={20} /> : <Plus size={20} />}
                                {editId ? "Edit Salary Record" : "Create New Salary Record"}
                            </h2>
                        </div>
                        <form onSubmit={handleSubmit} className="p-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Gross Salary (RWF)
                                    </label>
                                    <div className="relative">
                                        <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                                        <input 
                                            type="Number" 
                                            value={grossSalary} 
                                            onChange={(e) => setGrossSalary(e.target.value)}
                                            placeholder="0.00"
                                            className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-400 focus:border-transparent"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Total Deductions (RWF)
                                    </label>
                                    <div className="relative">
                                        <TrendingDown className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                                        <input 
                                            type="Number" 
                                            value={totalDeductions} 
                                            onChange={(e) => setTotalDeductions(e.target.value)}
                                            placeholder="0.00"
                                            className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-400 focus:border-transparent"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Net Salary (RWF)
                                    </label>
                                    <div className="relative">
                                        <TrendingUp className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                                        <input 
                                            type="Number" 
                                            value={netSalary} 
                                            onChange={(e) => setNetSalary(e.target.value)}
                                            placeholder="0.00"
                                            className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-400 focus:border-transparent"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Month of Payment
                                    </label>
                                    <div className="relative">
                                        <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                                        <input 
                                            type="text" 
                                            value={monthOfPayment} 
                                            onChange={(e) => setMonthOfPayment(e.target.value)}
                                            placeholder="January 2024"
                                            className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-400 focus:border-transparent"
                                        />
                                    </div>
                                </div>

                                <div className="md:col-span-2">
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Select Employee
                                    </label>
                                    <div className="relative">
                                        <Users className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                                        <select 
                                            value={employeeId} 
                                            onChange={(e) => setEmployeeId(e.target.value)}
                                            className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-400 focus:border-transparent bg-white"
                                        >
                                            <option value="">select employee</option>
                                            {employees.length > 0 ? (
                                                employees.map((empl) => (
                                                    <option key={empl._id} value={empl._id}>
                                                        {empl.firstName} {empl.lastName}
                                                    </option>
                                                ))
                                            ) : (
                                                <option disabled>No employee found</option>
                                            )}
                                        </select>
                                    </div>
                                </div>
                            </div>

                            <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-gray-200">
                                <button
                                    type="button"
                                    onClick={() => { setShowForm(false); setEditId(null); setGrossSalary(""); setTotalDeductions(""); setNetSalary(""); setMonthOfPayment(""); setEmployeeId(""); }}
                                    className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition"
                                >
                                    Cancel
                                </button>
                                <button 
                                    type="submit"
                                    className="flex items-center gap-2 px-6 py-2 bg-gray-800 text-white rounded-lg hover:bg-gray-900 transition shadow-sm"
                                >
                                    {editId ? <RefreshCw size={18} /> : <Plus size={18} />}
                                    {editId ? "Update" : "Create"}
                                </button>
                            </div>
                        </form>
                    </div>
                )}

                {/* Stats Cards */}
                {salaries.length > 0 && (
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
                        <div className="bg-white rounded-lg border border-gray-200 p-4">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-gray-500">Total Gross Salary</p>
                                    <p className="text-2xl font-bold text-gray-900 mt-1">RWF {totalGross.toLocaleString()}</p>
                                </div>
                                <div className="p-3 bg-gray-100 rounded-lg">
                                    <DollarSign size={24} className="text-gray-600" />
                                </div>
                            </div>
                        </div>
                        <div className="bg-white rounded-lg border border-gray-200 p-4">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-gray-500">Total Deductions</p>
                                    <p className="text-2xl font-bold text-gray-900 mt-1">RWF {totalDed.toLocaleString()}</p>
                                </div>
                                <div className="p-3 bg-gray-100 rounded-lg">
                                    <TrendingDown size={24} className="text-gray-600" />
                                </div>
                            </div>
                        </div>
                        <div className="bg-white rounded-lg border border-gray-200 p-4">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-gray-500">Total Net Salary</p>
                                    <p className="text-2xl font-bold text-gray-900 mt-1">RWF {totalNet.toLocaleString()}</p>
                                </div>
                                <div className="p-3 bg-gray-100 rounded-lg">
                                    <TrendingUp size={24} className="text-gray-600" />
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Search Section */}
                <div className="mb-6">
                    <div className="relative max-w-md">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                        <input 
                            type="text" 
                            value={search} 
                            onChange={(e) => setSearch(e.target.value)} 
                            placeholder="Search by gross salary or month..." 
                            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-400 focus:border-transparent"
                        />
                    </div>
                </div>

                {/* Salaries Table */}
                <div className="bg-white rounded-xl shadow-md border border-gray-200 overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-gray-50 border-b border-gray-200">
                                <tr>
                                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Gross Salary
                                    </th>
                                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Total Deductions
                                    </th>
                                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Net Salary
                                    </th>
                                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Month of Payment
                                    </th>
                                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Employee
                                    </th>
                                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Actions
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200">
                                {filteredSalary.length > 0 ? (
                                    filteredSalary.map((sala) => (
                                        <tr key={sala._id} className="hover:bg-gray-50 transition">
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex items-center gap-2">
                                                    <DollarSign size={16} className="text-gray-400" />
                                                    <span className="text-sm font-medium text-gray-900">
                                                        RWF {sala.grossSalary?.toLocaleString()}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex items-center gap-2">
                                                    <TrendingDown size={16} className="text-gray-400" />
                                                    <span className="text-sm text-gray-700">
                                                        RWF {sala.totalDeductions?.toLocaleString()}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex items-center gap-2">
                                                    <TrendingUp size={16} className="text-gray-400" />
                                                    <span className="text-sm font-semibold text-gray-900">
                                                        RWF {sala.netSalary?.toLocaleString()}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex items-center gap-2">
                                                    <Calendar size={16} className="text-gray-400" />
                                                    <span className="text-sm text-gray-700">{sala.monthOfPayment}</span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex items-center gap-2">
                                                    <Users size={16} className="text-gray-400" />
                                                    <span className="text-sm text-gray-900">
                                                        {sala.employeeId?.firstName} {sala.employeeId?.lastName}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex items-center gap-3">
                                                    <button 
                                                        onClick={() => handleEdit(sala)}
                                                        className="text-gray-600 hover:text-gray-900 transition p-1 hover:bg-gray-100 rounded"
                                                        title="Edit"
                                                    >
                                                        <Edit size={18} />
                                                    </button>
                                                    <button 
                                                        onClick={() => handleDelete(sala._id)}
                                                        className="text-gray-600 hover:text-gray-900 transition p-1 hover:bg-gray-100 rounded"
                                                        title="Delete"
                                                    >
                                                        <Trash2 size={18} />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="6" className="px-6 py-12 text-center">
                                            <div className="flex flex-col items-center gap-2 text-gray-400">
                                                <Receipt size={48} className="text-gray-300" />
                                                <p>No salaries found</p>
                                            </div>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Refresh Button */}
                <div className="mt-6 flex justify-end">
                    <button
                        onClick={() => { fetchSalaries(); fetchEmployees(); }}
                        className="flex items-center gap-2 text-gray-500 hover:text-gray-700 transition"
                    >
                        <RefreshCw size={16} />
                        Refresh Data
                    </button>
                </div>
            </div>
        </div>
    )
}

export default Salary;