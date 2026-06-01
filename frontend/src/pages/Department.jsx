import { useState, useEffect } from "react";
import API from "../api/axios.js";
import { 
  Building, Plus, Edit, Trash2, Search, X, 
  CheckCircle, AlertCircle, Hash, Layers, 
  RefreshCw, FolderTree 
} from "lucide-react";

function Department() {
    const [departmentCode, setDepartmentCode] = useState("");
    const [departmentName, setDepartmentName] = useState("");
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [search, setSearch] = useState("");
    const [showForm, setShowForm] = useState(false);

    const [departments, setDepartments] = useState([]);
    const [editId, setEditId] = useState(null);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState({ type: '', text: '' });

    const fetchDepartments = async () => {
        setLoading(true);
        try {
            const res = await API.get("/departments");
            setDepartments(res.data.departments || []);
        } catch (error) {
            setError(error.response?.data?.message || "failed to fetch departments");
            setMessage({ type: 'error', text: error.response?.data?.message || "Failed to fetch departments" });
            setTimeout(() => setMessage({ type: '', text: '' }), 3000);
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        fetchDepartments();
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setSuccess("");

        if (!departmentCode || !departmentName) {
            setMessage({ type: 'error', text: 'All fields are required!' });
            setTimeout(() => setMessage({ type: '', text: '' }), 3000);
            return;
        }

        try {
            if (editId) {
                const res = await API.put(`/departments/${editId}`, { departmentCode, departmentName });
                if (res.data.success) {
                    setMessage({ type: 'success', text: 'Department updated successfully!' });
                }
            } else {
                const res = await API.post("/departments", { departmentCode, departmentName });
                if (res.data.success) {
                    setMessage({ type: 'success', text: 'Department created successfully!' });
                }
            }

            setDepartmentCode("");
            setDepartmentName("");
            setEditId("");
            setShowForm(false);
            fetchDepartments();
            setTimeout(() => setMessage({ type: '', text: '' }), 3000);
        } catch (error) {
            setError(error.response?.data?.message || "operation failed on both create and update");
            setMessage({ type: 'error', text: error.response?.data?.message || "Operation failed!" });
            setTimeout(() => setMessage({ type: '', text: '' }), 3000);
        }
    }

    const deleteDepartments = async (id) => {
        if (window.confirm('Are you sure you want to delete this department?')) {
            try {
                await API.delete(`/departments/${id}`);
                fetchDepartments();
                setMessage({ type: 'success', text: 'Department deleted successfully!' });
                setTimeout(() => setMessage({ type: '', text: '' }), 3000);
            } catch (error) {
                setMessage({ type: 'error', text: "Failed to delete department!" });
                setTimeout(() => setMessage({ type: '', text: '' }), 3000);
            }
        }
    }

    const handleEdit = (dept) => {
        setDepartmentCode(dept.departmentCode);
        setDepartmentName(dept.departmentName);
        setEditId(dept._id);
        setShowForm(true);
    }

    const handleCancel = () => {
        setDepartmentCode("");
        setDepartmentName("");
        setEditId(null);
        setShowForm(false);
    }

    const filteredDepartments = departments.filter((dept) => {
        const term = search.toLowerCase();
        return (
            String(dept.departmentCode || "").toLowerCase().includes(term) ||
            dept.departmentName?.toLowerCase().includes(term)
        )
    })

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <div className="bg-white border-b border-gray-200 shadow-sm">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
                    <div className="flex justify-between items-center">
                        <div>
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-gray-100 rounded-lg">
                                    <Building className="h-6 w-6 text-gray-700" />
                                </div>
                                <div>
                                    <h1 className="text-3xl font-bold text-gray-900">Department Management</h1>
                                    <p className="text-gray-600 mt-1">Organize and manage your departments</p>
                                </div>
                            </div>
                        </div>
                        <button
                            onClick={() => { setShowForm(!showForm); if (showForm) handleCancel(); }}
                            className="flex items-center gap-2 bg-gray-900 text-white px-4 py-2 rounded-lg hover:bg-gray-800 transition-all duration-200 shadow-sm"
                        >
                            {showForm ? <X size={20} /> : <Plus size={20} />}
                            {showForm ? "Cancel" : "Add Department"}
                        </button>
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Message Alert */}
                {message.text && (
                    <div className={`mb-6 p-4 rounded-lg flex items-center gap-3 ${
                        message.type === 'success' 
                            ? 'bg-green-50 border border-green-200 text-green-800' 
                            : 'bg-red-50 border border-red-200 text-red-800'
                    }`}>
                        {message.type === 'success' ? <CheckCircle size={20} /> : <AlertCircle size={20} />}
                        <span>{message.text}</span>
                    </div>
                )}

                {/* Form Section */}
                {showForm && (
                    <div className="bg-white rounded-xl shadow-lg border border-gray-200 mb-8 overflow-hidden transition-all duration-300">
                        <div className="bg-gray-50 px-6 py-4 border-b border-gray-200">
                            <h2 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
                                {editId ? <Edit size={20} /> : <Plus size={20} />}
                                {editId ? "Edit Department" : "Create New Department"}
                            </h2>
                        </div>
                        <form onSubmit={handleSubmit} className="p-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Department Code
                                    </label>
                                    <div className="relative">
                                        <Hash className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                                        <input 
                                            type="text" 
                                            value={departmentCode} 
                                            onChange={(e) => setDepartmentCode(e.target.value)} 
                                            placeholder="e.g., DEP001" 
                                            required 
                                            className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-400 focus:border-transparent transition"
                                        />
                                    </div>
                                    <p className="mt-1 text-xs text-gray-500">Unique identifier for the department</p>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Department Name
                                    </label>
                                    <div className="relative">
                                        <Layers className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                                        <input 
                                            type="text" 
                                            value={departmentName} 
                                            onChange={(e) => setDepartmentName(e.target.value)} 
                                            placeholder="e.g., Human Resources" 
                                            required 
                                            className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-400 focus:border-transparent transition"
                                        />
                                    </div>
                                    <p className="mt-1 text-xs text-gray-500">Full name of the department</p>
                                </div>
                            </div>

                            <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-gray-200">
                                <button
                                    type="button"
                                    onClick={handleCancel}
                                    className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition"
                                >
                                    Cancel
                                </button>
                                <button 
                                    type="submit"
                                    className="flex items-center gap-2 px-6 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition shadow-sm"
                                >
                                    {editId ? <RefreshCw size={18} /> : <Plus size={18} />}
                                    {editId ? "Update Department" : "Create Department"}
                                </button>
                            </div>
                        </form>
                    </div>
                )}

                {/* Search and Stats Section */}
                <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div className="relative flex-1 max-w-md">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                        <input 
                            type="text" 
                            placeholder="Search by department code or name..." 
                            value={search} 
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-400 focus:border-transparent"
                        />
                    </div>
                    <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                            <FolderTree size={18} />
                            <span>Total Departments: <strong className="text-gray-900">{departments.length}</strong></span>
                        </div>
                        <button
                            onClick={fetchDepartments}
                            className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition"
                        >
                            <RefreshCw size={16} />
                            Refresh
                        </button>
                    </div>
                </div>

                {/* Departments Table */}
                <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-gray-50 border-b border-gray-200">
                                <tr>
                                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Department Code
                                    </th>
                                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Department Name
                                    </th>
                                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Actions
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200">
                                {loading ? (
                                    <tr>
                                        <td colSpan="3" className="px-6 py-8 text-center text-gray-500">
                                            <div className="flex items-center justify-center gap-2">
                                                <RefreshCw size={20} className="animate-spin" />
                                                Loading departments...
                                            </div>
                                        </td>
                                    </tr>
                                ) : filteredDepartments.length > 0 ? (
                                    filteredDepartments.map((dept) => (
                                        <tr key={dept._id} className="hover:bg-gray-50 transition">
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex items-center gap-2">
                                                    <div className="p-1.5 bg-gray-100 rounded-lg">
                                                        <Hash size={16} className="text-gray-600" />
                                                    </div>
                                                    <span className="font-mono text-sm font-medium text-gray-900">
                                                        {dept.departmentCode}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex items-center gap-2">
                                                    <div className="p-1.5 bg-gray-100 rounded-lg">
                                                        <Building size={16} className="text-gray-600" />
                                                    </div>
                                                    <span className="text-sm text-gray-700">
                                                        {dept.departmentName}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex items-center gap-3">
                                                    <button 
                                                        onClick={() => handleEdit(dept)}
                                                        className="text-blue-600 hover:text-blue-800 transition p-1 hover:bg-blue-50 rounded"
                                                        title="Edit"
                                                    >
                                                        <Edit size={18} />
                                                    </button>
                                                    <button 
                                                        onClick={() => deleteDepartments(dept._id)}
                                                        className="text-red-600 hover:text-red-800 transition p-1 hover:bg-red-50 rounded"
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
                                        <td colSpan="3" className="px-6 py-12 text-center">
                                            <div className="flex flex-col items-center gap-2 text-gray-500">
                                                <Building size={48} className="text-gray-300" />
                                                <p>No departments found</p>
                                                {search && (
                                                    <button 
                                                        onClick={() => setSearch("")}
                                                        className="text-sm text-gray-600 hover:text-gray-900 underline"
                                                    >
                                                        Clear search
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Quick Stats Cards */}
                {departments.length > 0 && (
                    <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        <div className="bg-white rounded-lg border border-gray-200 p-4">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-gray-600">Total Departments</p>
                                    <p className="text-2xl font-bold text-gray-900">{departments.length}</p>
                                </div>
                                <div className="p-3 bg-gray-100 rounded-lg">
                                    <Building size={24} className="text-gray-700" />
                                </div>
                            </div>
                        </div>
                        <div className="bg-white rounded-lg border border-gray-200 p-4">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-gray-600">Active</p>
                                    <p className="text-2xl font-bold text-gray-900">{departments.length}</p>
                                </div>
                                <div className="p-3 bg-green-100 rounded-lg">
                                    <CheckCircle size={24} className="text-green-600" />
                                </div>
                            </div>
                        </div>
                        <div className="bg-white rounded-lg border border-gray-200 p-4">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-gray-600">Search Results</p>
                                    <p className="text-2xl font-bold text-gray-900">{filteredDepartments.length}</p>
                                </div>
                                <div className="p-3 bg-blue-100 rounded-lg">
                                    <Search size={24} className="text-blue-600" />
                                </div>
                            </div>
                        </div>
                        <div className="bg-white rounded-lg border border-gray-200 p-4">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-gray-600">Last Updated</p>
                                    <p className="text-sm font-medium text-gray-900">Just now</p>
                                </div>
                                <div className="p-3 bg-gray-100 rounded-lg">
                                    <RefreshCw size={24} className="text-gray-600" />
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}

export default Department;