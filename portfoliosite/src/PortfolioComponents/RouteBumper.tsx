import { useNavigate, useLocation } from "react-router-dom";
import getBackendURL from "../utils/getBackendURL";
import axios from "axios";
import { useEffect } from "react";
import RefreshToken from "../hooks/refreshToken";

export default function RouteBumper()  {
    const backend = getBackendURL();
    const location = useLocation();
    const navigate = useNavigate();

    useEffect(() => {
        const checkPerms = async() => {
            try {
                const payload = {
                    token:  localStorage.getItem("currentLoginToken"),
                    route: location.pathname
                }
                
                const perms = await (await axios.post(`${backend}/check-perms-for-route`, payload)).data
                console.log("sent payload");

                if(perms !== "hasPerms")
                    navigate("/");
                else
                    await RefreshToken();
            } catch (err) {
                console.error('Call Failed: ', err);
            }
        }
        
        checkPerms();
    }, [location, navigate, backend])

    return null
};