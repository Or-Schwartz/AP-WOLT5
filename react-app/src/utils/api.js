// Points directly at the web-server container in Docker,
// or localhost when running outside Docker for dev.
const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export default BASE_URL;