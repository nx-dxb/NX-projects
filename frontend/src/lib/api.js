import axios from "axios";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
export const API = `${BACKEND_URL}/api`;

function getSessionId() {
    let sid = localStorage.getItem("brochure_session_id");
    if (!sid) {
        sid = "s_" + Math.random().toString(36).slice(2) + Date.now().toString(36);
        localStorage.setItem("brochure_session_id", sid);
    }
    return sid;
}

export const api = axios.create({ baseURL: API });
api.interceptors.request.use((config) => {
    config.headers["X-Session-Id"] = getSessionId();
    return config;
});

export { BACKEND_URL };
export const sessionId = getSessionId;
