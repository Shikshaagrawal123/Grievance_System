import { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

const AuthContext = createContext();

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

export const AuthProvider = ({ children }) => {
  const [student, setStudent] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedToken = localStorage.getItem('token');
    const storedStudent = localStorage.getItem('student');
    if (storedToken && storedStudent) {
      setToken(storedToken);
      setStudent(JSON.parse(storedStudent));
      axios.defaults.headers.common['Authorization'] = `Bearer ${storedToken}`;
    }
    setLoading(false);
  }, []);

  const register = async (name, email, password) => {
    const res = await axios.post(`${API_URL}/register`, { name, email, password });
    const { token: newToken, student: newStudent } = res.data;
    localStorage.setItem('token', newToken);
    localStorage.setItem('student', JSON.stringify(newStudent));
    axios.defaults.headers.common['Authorization'] = `Bearer ${newToken}`;
    setToken(newToken);
    setStudent(newStudent);
    return res.data;
  };

  const login = async (email, password) => {
    const res = await axios.post(`${API_URL}/login`, { email, password });
    const { token: newToken, student: newStudent } = res.data;
    localStorage.setItem('token', newToken);
    localStorage.setItem('student', JSON.stringify(newStudent));
    axios.defaults.headers.common['Authorization'] = `Bearer ${newToken}`;
    setToken(newToken);
    setStudent(newStudent);
    return res.data;
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('student');
    delete axios.defaults.headers.common['Authorization'];
    setToken(null);
    setStudent(null);
  };

  return (
    <AuthContext.Provider value={{ student, token, loading, register, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
