import axios from 'axios';

const API_BASE = 'http://localhost:5000';

export default axios.create({
  baseURL: API_BASE + '/api',
  timeout: 20000
});
