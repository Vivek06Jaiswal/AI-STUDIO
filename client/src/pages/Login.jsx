// import React, { useState, useContext } from 'react';
// import { AuthContext } from '../context/AuthContext';
// import { useNavigate, Link } from 'react-router-dom';
// import API from '../services/api';

// export default function Login() {
//   const [form, setForm] = useState({ email: '', password: '' });
//   const { setAuth } = useContext(AuthContext);
//   const navigate = useNavigate();

//   const submit = async (e) => {
//     e.preventDefault();
//     try {
//       const res = await API.post('/auth/login', form);
//       setAuth(res.data.token, res.data.user);
//       navigate('/');
//     } catch (err) {
//       console.error('Login error:', err?.response?.data || err.message);
//       alert(err?.response?.data?.message || 'Login failed');
//     }
//   };

//   return (
//     <div style={{ maxWidth: 420, margin: '40px auto' }}>
//       <h2>Login</h2>
//       <form onSubmit={submit} style={{ display: 'grid', gap: 8 }}>
//         <input placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
//         <input type="password" placeholder="Password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
//         <button type="submit">Login</button>
//       </form>
//       <div style={{ marginTop: 12 }}>
//         Don't have an account? <Link to="/register">Register</Link>
//       </div>
//     </div>
//   );
// }


import React, { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import API from '../services/api';

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  const { setAuth } = useContext(AuthContext);
  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    try {
      const res = await API.post('/auth/login', form);
      setAuth(res.data.token, res.data.user);
      navigate('/dashboard');
    } catch (err) {
      alert(err?.response?.data?.message || 'Login failed');
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <h2>Welcome Back</h2>
        <p className="subtitle">Login to your account</p>

        <form onSubmit={submit}>
          <input
            type="email"
            placeholder="Email Address"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            required
          />

          <input
            type="password"
            placeholder="Password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            required
          />

          <button type="submit">Login</button>
        </form>

        <p className="register-link">
          Don’t have an account? <Link to="/register">Register</Link>
        </p>
      </div>
    </div>
  );
}
