interface PortfolioHeader {
    height?: string;
}

import { useNavigate, useLocation } from "react-router-dom";
import RefreshToken from "../hooks/refreshToken";


const PortfolioHeader: React.FC<PortfolioHeader> = ({height = "15vh"}) => {
    const navigate = useNavigate();
    const location = useLocation();
    RefreshToken();


    const sendToMainPages = () => {
        const path = location.pathname;

        if(!(path === "/" || path.startsWith("/blog") || path.startsWith("/snippet") || path.startsWith("/portfolio") || path.startsWith("/secret")))
            navigate("/")
    }

    return (
        <div className="bg-lighter-black w-full max-h-[15vh] h-[full] border-b-2 border-blue-500 text-primary" style={{height}}>     {/*w-1/2 is w-[50%], w-full is same as w-[100%]*/}
            <div className="flex w-fit m-auto h-full items-center cursor-pointer" onClick={sendToMainPages}>  {/*This was a fun lil experiment, tis just a lambda apparently*/}
                <img src="/images/MainPfp.jpg" className="h-[90%] rounded-full"/>
                <h1 className="ml-4 text-[calc(5.5vh)]">blowupthenoobs</h1> {/*text originally 50px*/}
            </div>
        </div>
    )
}

export default PortfolioHeader