import { useEffect, useState } from "react";
import API from "../api/axios.js";
import { 
  Search, Plus, Edit, Trash2, RefreshCw, User, 
  Mail, MapPin, Briefcase, Phone, Calendar, 
  Users, Hash, Building, X, CheckCircle, AlertCircle 
} from "lucide-react";

function Employee() {
    const [employeeNumber, setEmployeeNumber] = useState("");
    const [firstName, setFirstName] = useState("");
    const [lastName, setLastName] = useState("");
    const [address, setAddress] = useState("");
    const [position, setPosition] = useState("");
    const [telephone, setTelephone] = useState("");
    const [gender, setGender] = useState("");
    const [hiredDate, setHiredDate] = useState("");
    const [departmentId, setDepartmentId] = useState("");
    const [search,setSearch] = useState("");
    const [showForm, setShowForm] = useState(false);

    const [employees, setEmployees] = useState([]);
    const [departments, setDepartments] = useState([]);
    const [editId, setEditId] = useState(null);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState({ type: '', text: '' });

    const fetchEmployees = async () => {
        setLoading(true);
        try {
            const res = await API.get("/employees");
            setEmployees(res.data.employees || []);
        } catch (err) {
            console.log("Employee fetch error:", err.message);
        } finally {
            setLoading(false);
        }
    };

    const fetchDepartments = async () => {
        try {
            const res = await API.get("/departments");
            setDepartments(res.data.departments || []);
        } catch (err) {
            console.log("Department fetch error:", err.message);
        }
    };

    useEffect(() => {
        fetchEmployees();
        fetchDepartments();
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!employeeNumber || !firstName || !lastName || !address ||
            !position || !telephone || !gender || !hiredDate || !departmentId) {
            setMessage({ type: 'error', text: 'All fields are required!' });
            setTimeout(() => setMessage({ type: '', text: '' }), 3000);
            return;
        }

        const payload = {employeeNumber,firstName,lastName,address,position,telephone,gender,hiredDate,departmentId};

        try {
            if (editId) {
                await API.put(`/employees/${editId}`, payload);
                setMessage({ type: 'success', text: 'Employee updated successfully!' });
            } else {
                await API.post("/employees", payload);
                setMessage({ type: 'success', text: 'Employee created successfully!' });
            }

            setEmployeeNumber("");
            setFirstName("");
            setLastName("");
            setAddress("");
            setPosition("");
            setTelephone("");
            setGender("");
            setHiredDate("");
            setDepartmentId("");
            setEditId(null);
            setShowForm(false);

            fetchEmployees();
            setTimeout(() => setMessage({ type: '', text: '' }), 3000);

        } catch (err) {
            console.log(err.response?.data || err.message);
            setMessage({ type: 'error', text: err.response?.data?.message || "Operation failed!" });
            setTimeout(() => setMessage({ type: '', text: '' }), 3000);
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this employee?')) {
            try {
                await API.delete(`/employees/${id}`);
                fetchEmployees();
                setMessage({ type: 'success', text: 'Employee deleted successfully!' });
                setTimeout(() => setMessage({ type: '', text: '' }), 3000);
            } catch (err) {
                console.log(err.message);
                setMessage({ type: 'error', text: 'Failed to delete employee!' });
                setTimeout(() => setMessage({ type: '', text: '' }), 3000);
            }
        }
    };

    const handleEdit = (emp) => {
        setEmployeeNumber(emp.employeeNumber);
        setFirstName(emp.firstName);
        setLastName(emp.lastName);
        setAddress(emp.address);
        setPosition(emp.position);
        setTelephone(emp.telephone);
        setGender(emp.gender);
        setHiredDate(emp.hiredDate?.split("T")[0]);
        setDepartmentId(emp.departmentId?._id); 
        setEditId(emp._id);
        setShowForm(true);
    };

    const handleCancel = () => {
        setEmployeeNumber("");
        setFirstName("");
        setLastName("");
        setAddress("");
        setPosition("");
        setTelephone("");
        setGender("");
        setHiredDate("");
        setDepartmentId("");
        setEditId(null);
        setShowForm(false);
    };

    const filteredEmployees = employees.filter((emp) => {
        const term = search.toLowerCase();
        return (
            String(emp.employeeNumber || "").toLowerCase().includes(term) ||
            emp.firstName?.toLowerCase().includes(term) ||
            emp.lastName?.toLowerCase().includes(term)
        );
    });

    return (
        <div className="min-h-screen bg-gray-50">
            <div className="bg-white border-b border-gray-200 shadow-sm">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
                    <div className="flex justify-between items-center">
                        <div>
                            <h1 className="text-3xl font-bold text-gray-900">Employee Management System</h1>
                            <p className="text-gray-600 mt-1">Manage your workforce efficiently</p>
                        </div>
                        <button
                            onClick={() => { setShowForm(!showForm); if(showForm) handleCancel(); }}
                            className="flex items-center gap-2 bg-gray-900 text-white px-4 py-2 rounded-lg hover:bg-gray-800 transition-all duration-200"
                        >
                            {showForm ? <X size={20} /> : <Plus size={20} />}
                            {showForm ? "Cancel" : "Add Employee"}
                        </button>
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            
                {message.text && (
                    <div className={`mb-6 p-4 rounded-lg flex items-center gap-3 ${
                        message.type === 'success' ? 'bg-green-50 border border-green-200 text-green-800' : 'bg-red-50 border border-red-200 text-red-800'
                    }`}>
                        {message.type === 'success' ? <CheckCircle size={20} /> : <AlertCircle size={20} />}
                        <span>{message.text}</span>
                    </div>
                )}

                {/* Form Section */}
                {showForm && (
                    <div className="bg-white rounded-xl shadow-lg border border-gray-200 mb-8 overflow-hidden">
                        <div className="bg-gray-50 px-6 py-4 border-b border-gray-200">
                            <h2 className="text-xl font-semibold text-gray-900">
                                {editId ? "Edit Employee" : "Add New Employee"}
                            </h2>
                        </div>
                        <form onSubmit={handleSubmit} className="p-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Employee Number
                                    </label>
                                    <div className="relative">
                                        <Hash className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                                        <input
                                            type="text"
                                            placeholder="EMP001"
                                            value={employeeNumber}
                                            onChange={(e) => setEmployeeNumber(e.target.value)}
                                            className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-400 focus:border-transparent"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        First Name
                                    </label>
                                    <div className="relative">
                                        <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                                        <input
                                            type="text"
                                            placeholder="John"
                                            value={firstName}
                                            onChange={(e) => setFirstName(e.target.value)}
                                            className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-400 focus:border-transparent"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Last Name
                                    </label>
                                    <div className="relative">
                                        <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                                        <input
                                            type="text"
                                            placeholder="Doe"
                                            value={lastName}
                                            onChange={(e) => setLastName(e.target.value)}
                                            className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-400 focus:border-transparent"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Address
                                    </label>
                                    <div className="relative">
                                        <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                                        <input
                                            type="text"
                                            placeholder="123 Main St"
                                            value={address}
                                            onChange={(e) => setAddress(e.target.value)}
                                            className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-400 focus:border-transparent"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Position
                                    </label>
                                    <div className="relative">
                                        <Briefcase className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                                        <input
                                            type="text"
                                            placeholder="Software Engineer"
                                            value={position}
                                            onChange={(e) => setPosition(e.target.value)}
                                            className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-400 focus:border-transparent"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Telephone
                                    </label>
                                    <div className="relative">
                                        <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                                        <input
                                            type="tel"
                                            placeholder="+1234567890"
                                            value={telephone}
                                            onChange={(e) => setTelephone(e.target.value)}
                                            className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-400 focus:border-transparent"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Gender
                                    </label>
                                    <select 
                                        value={gender} 
                                        onChange={(e) => setGender(e.target.value)}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-400 focus:border-transparent bg-white"
                                    >
                                        <option value="">Select Gender</option>
                                        <option value="male">Male</option>
                                        <option value="female">Female</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Hired Date
                                    </label>
                                    <div className="relative">
                                        <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                                        <input 
                                            type="date"
                                            value={hiredDate}
                                            onChange={(e) => setHiredDate(e.target.value)}
                                            className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-400 focus:border-transparent"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Department
                                    </label>
                                    <div className="relative">
                                        <Building className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                                        <select 
                                            value={departmentId} 
                                            onChange={(e) => setDepartmentId(e.target.value)}
                                            className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-400 focus:border-transparent bg-white"
                                        >
                                            <option value="">Select Department</option>
                                            {departments.length > 0 ? (
                                                departments.map((d) => (
                                                    <option key={d._id} value={d._id}>{d.departmentName}</option>
                                                ))
                                            ) : (
                                                <option disabled>No departments found</option>
                                            )}
                                        </select>
                                    </div>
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
                                    className="flex items-center gap-2 px-6 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition"
                                >
                                    {editId ? <RefreshCw size={18} /> : <Plus size={18} />}
                                    {editId ? "Update Employee" : "Create Employee"}
                                </button>
                            </div>
                        </form>
                    </div>
                )}

                {/* Search Section */}
                <div className="mb-6">
                    <div className="relative max-w-md">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                        <input 
                            type="text" 
                            placeholder="Search by employee number, first name, or last name..." 
                            value={search} 
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-400 focus:border-transparent"
                        />
                    </div>
                </div>

                {/* Employee Table */}
                <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-gray-50 border-b border-gray-200">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Emp #</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">First Name</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Last Name</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Address</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Position</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Phone</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Gender</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Hired Date</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Department</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200">
                                {loading ? (
                                    <tr>
                                        <td colSpan="10" className="px-6 py-8 text-center text-gray-500">
                                            Loading employees...
                                        </td>
                                    </tr>
                                ) : filteredEmployees.length > 0 ? (
                                    filteredEmployees.map((emp) => (
                                        <tr key={emp._id} className="hover:bg-gray-50 transition">
                                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{emp.employeeNumber}</td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{emp.firstName}</td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{emp.lastName}</td>
                                            <td className="px-6 py-4 text-sm text-gray-600 max-w-xs truncate">{emp.address}</td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{emp.position}</td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{emp.telephone}</td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600 capitalize">{emp.gender}</td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                                                {new Date(emp.hiredDate).toLocaleDateString()}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className="px-2 py-1 text-xs font-medium bg-gray-100 text-gray-700 rounded-full">
                                                    {emp.departmentId?.departmentName}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm">
                                                <button 
                                                    onClick={() => handleEdit(emp)}
                                                    className="text-blue-600 hover:text-blue-800 mr-3 transition"
                                                >
                                                    <Edit size={18} />
                                                </button>
                                                <button 
                                                    onClick={() => handleDelete(emp._id)}
                                                    className="text-red-600 hover:text-red-800 transition"
                                                >
                                                    <Trash2 size={18} />
                                                </button>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="10" className="px-6 py-8 text-center text-gray-500">
                                            No employees found
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Stats */}
                {employees.length > 0 && (
                    <div className="mt-6 flex items-center justify-between text-sm text-gray-600">
                        <div className="flex items-center gap-2">
                            <Users size={18} />
                            <span>Total Employees: <strong className="text-gray-900">{employees.length}</strong></span>
                        </div>
                        <button
                            onClick={fetchEmployees}
                            className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition"
                        >
                            <RefreshCw size={16} />
                            Refresh
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}

export default Employee;