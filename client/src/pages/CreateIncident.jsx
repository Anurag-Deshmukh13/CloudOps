
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import incidentService from "../services/incidentService";

const CreateIncident = () => {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    title: "",
    description: "",
    category: "infrastructure",
    priority: "medium",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const data = await incidentService.create(form);
      navigate(`/incidents/${data.incident._id}`);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to create incident. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="form-page">
      <div className="form-card">
        <Link to="/dashboard">← Back to Dashboard</Link>

        <h1>Create Incident</h1>
        <p>Report a new service or infrastructure issue.</p>

        {error && <div className="error-message">{error}</div>}

        <form onSubmit={handleSubmit}>
          <label>Incident Title</label>
          <input
            name="title"
            value={form.title}
            onChange={handleChange}
            placeholder="e.g. Production API Server Down"
            minLength={5}
            maxLength={120}
            required
          />

          <label>Description</label>
          <textarea
            name="description"
            value={form.description}
            onChange={handleChange}
            placeholder="Describe the issue and its impact..."
            minLength={10}
            maxLength={5000}
            rows={5}
            required
          />

          <label>Category</label>
          <select
            name="category"
            value={form.category}
            onChange={handleChange}
          >
            <option value="infrastructure">Infrastructure</option>
            <option value="network">Network</option>
            <option value="application">Application</option>
            <option value="database">Database</option>
            <option value="security">Security</option>
            <option value="other">Other</option>
          </select>

          <label>Priority</label>
          <select
            name="priority"
            value={form.priority}
            onChange={handleChange}
          >
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
            <option value="critical">Critical</option>
          </select>

          <button type="submit" disabled={loading}>
            {loading ? "Creating..." : "Create Incident"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default CreateIncident;
