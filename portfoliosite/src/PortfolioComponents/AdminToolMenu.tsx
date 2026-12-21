import { useLocation } from "react-router-dom";
import RouteBumper from "./RouteBumper";


import PorfolioHeader from "./PortfolioHeader"
import BlogWriter from "./BlogWritingMenu";
import { useState } from "react";

export default function AdminToolMenu() {
    const location = useLocation();
    const currentPath = location.pathname.substring(6);
    const [toolOpened, setToolOpen] = useState(false);

    const openTool = async () => {
        await RouteBumper();
        setToolOpen(true);
        console.log("checked");
    }

    openTool();

    return (
        <div>
            <PorfolioHeader/>
            {toolOpened && 
                <div className="flex ml-[100px] mt-10 w-full">
                    {currentPath === "/"?
                        <>
                            <p>This probably shouldn't exist ¯\_(ツ)_/¯</p>
                        </>:
                    currentPath === "/blogging"?
                        <>
                            <BlogWriter/>
                        </>:
                    // currentPath === "/portfolio" || currentPath.startsWith("/portfolio/") ?
                    //     <>
                    //         <PortfolioPiecesMenu/>
                    //     </>:
                    <>
                        <p>This probably shouldn't exist ¯\_(ツ)_/¯</p>
                    </>
                    }
                </div>
            }
        </div>
    )
}