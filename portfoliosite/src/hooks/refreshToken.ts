import axios from "axios";
import getBackendURL from "../utils/getBackendURL";


const RefreshToken = async () => {
    const backend = getBackendURL();
        try{
            const payload = {
                token: localStorage.getItem("currentLoginToken"),
            }
            const response = await axios.post(`${backend}/user-service/refresh-login-token`, payload)
            localStorage.setItem("currentLoginToken", response.data)
        } catch(err)
        {
            console.error('Refresh Failed: ', err)
        }


}

export default RefreshToken;