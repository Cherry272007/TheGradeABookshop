import { createContext, useContext, useEffect, useState } from "react";
import axiosClient from "../axios/axios-client";

const StateContext = createContext({
    user: null,
    token: null,
    userLoading: true,
    setUser: () => {},
    setToken: () => {},
});

export const ContextProvider = ({ children }) => {
    const [user, setUser] = useState({});
    const [token, _setToken] = useState(localStorage.getItem('ACCESS_TOKEN'));
    const [userLoading, setUserLoading] = useState(!!localStorage.getItem('ACCESS_TOKEN'));

    const setToken = (token) => {
        _setToken(token);
        if (token) {
            localStorage.setItem('ACCESS_TOKEN', token);
        } else {
            localStorage.removeItem('ACCESS_TOKEN');
        }
    };

    useEffect(() => {
        if (!localStorage.getItem('ACCESS_TOKEN')) {
            setUserLoading(false);
            return;
        }
        axiosClient.get('/me')
            .then(res => {
                const u = res.data?.data || res.data;
                // Always stamp _imgTs so navbar avatar cache-busts on load
                setUser({ ...u, _imgTs: Date.now() });
            })
            .catch(() => {
                setToken(null);
                setUser({});
            })
            .finally(() => setUserLoading(false));
    }, []);

    return (
        <StateContext.Provider value={{ user, token, userLoading, setUser, setToken }}>
            {children}
        </StateContext.Provider>
    );
};

export const useStateContext = () => useContext(StateContext);
