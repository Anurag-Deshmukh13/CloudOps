
import { useEffect, useState } from "react";
import userService from "../services/userService";
import { useAuth } from "../context/AuthContext";
import { Users, ShieldCheck } from "lucide-react";

const UserManagement = () => {
  const { user: currentUser } = useAuth();

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  useEffect(() => {
    let cancelled = false;

    const loadUsers = async () => {
        try {
        const data = await userService.getAll();

        if (!cancelled) {
            setUsers(data.users);
        }
        } catch (err) {
        if (!cancelled) {
            setError(
            err.response?.data?.message || "Unable to load users."
            );
        }
        } finally {
        if (!cancelled) {
            setLoading(false);
        }
        }
    };

    loadUsers();

    return () => {
        cancelled = true;
    };
  }, []);

  const handleRoleChange = async (userId, newRole) => {
    try {
      setUpdatingId(userId);
      setError("");
      setSuccess("");

      await userService.updateRole(userId, newRole);

      setUsers((previousUsers) =>
        previousUsers.map((item) =>
          item._id === userId
            ? { ...item, role: newRole }
            : item
        )
      );

      setSuccess("User role updated successfully.");
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to update user role."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  if (loading) {
    return <div className="page-container">Loading users...</div>;
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1>User Management</h1>
          <p>Manage registered users and their access roles.</p>
        </div>

        <Users size={30} />
      </div>

      {error && <div className="error-message">{error}</div>}
      {success && <div className="success-message">{success}</div>}

      <div className="stats-grid">
        <div className="stat-card">
          <span>Total Users</span>
          <h2>{users.length}</h2>
        </div>
        <div className="stat-card">
          <span>Administrators</span>
          <h2>{users.filter((u) => u.role === "admin").length}</h2>
        </div>
        <div className="stat-card">
          <span>Engineers</span>
          <h2>{users.filter((u) => u.role === "engineer").length}</h2>
        </div>
        <div className="stat-card">
          <span>Reporters</span>
          <h2>{users.filter((u) => u.role === "reporter").length}</h2>
        </div>
      </div>

      <div className="incidents-section">
        <h2>
          <ShieldCheck size={20} /> Registered Users
        </h2>

        <div className="table-wrapper">
          <table className="users-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Change Role</th>
              </tr>
            </thead>

            <tbody>
              {users.map((item) => (
                <tr key={item._id}>
                  <td>{item.name}</td>
                  <td>{item.email}</td>
                  <td>{item.role}</td>
                  <td>
                    <select
                      value={item.role}
                      disabled={
                        item._id === currentUser?.id ||
                        updatingId === item._id
                      }
                      onChange={(e) =>
                        handleRoleChange(item._id, e.target.value)
                      }
                    >
                      <option value="reporter">Reporter</option>
                      <option value="engineer">Engineer</option>
                      <option value="admin">Admin</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default UserManagement;
