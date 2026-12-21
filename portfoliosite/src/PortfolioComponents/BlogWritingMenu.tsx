import { useEffect, useState } from "react";
import getBackendURL from "../utils/getBackendURL"
import axios from "axios";
import { useNavigate } from "react-router-dom";
import MarkDownBubble from "./MarkDownBubble";
import BlogDraftThumbail from "./BlogDraftThumbnail";

interface Blog {
    title: string;
    content: string;
    id: number;
}

export default function PortfolioPiecesMenu() {
    const backend = getBackendURL();
    const navigate = useNavigate();

    const [title, setTitle] = useState("");
    const [content, setContent] = useState("");
    const [blogType, setBlogType] = useState("draft");
    const [mode, setMode] = useState("writing");
    const [blogID, setBlogId] = useState<number>();
    const [blogDrafts, setBlogDrafts] = useState<Blog[]>([]);
    const [showBlogSelectModal, setBlogSelectModal] = useState(false);
    const [speculatedDraft, setSpeculatedDraft] = useState<number | undefined>();

    //Animation stuffs
    // const [lastCheckedTime, SetCheckedTime] = useState(1000);
    const [currentAnimationTime, SetAnimationTime] = useState(0);
    const [notifPosition, setNotifPosition] = useState(0);


    const speculateDraft = (index: number | undefined) => {
        setSpeculatedDraft(index);
        setBlogSelectModal(true);
        console.log("set speculated index to: ", index);
    }

    const loadDraft = () => {
        if(speculatedDraft !== undefined)
        {
            var draft;
            for(var i = 0; i < blogDrafts.length; i++){
                if(blogDrafts[i].id == speculatedDraft)
                    draft = blogDrafts[i];
            }

            if(draft === undefined)
                return;

            setBlogId(speculatedDraft);
            // console.log(blogID);
            setTitle(draft.title)
            setContent(draft.content)
            setBlogSelectModal(false);
        }
        else
        {
            // console.log("workin magik")
            setBlogId(undefined);
            setTitle("");
            setContent("");
            setBlogSelectModal(false);
        }
        
    }

    const togglePreview = () => {
        if(mode === "writing")
            setMode("preview")
        else
        {
            setMode("writing")
        }
    }

    const sendData = async () => {
        try{
            if(blogID === undefined) {
                const payload = {
                        title: title,
                        content: content,
                        blogType: blogType
                    }
                const response = await axios.post(`${backend}/post-blog`, payload)

                if(blogType !== "draft")
                    navigate("/blog" + response.data);
                else
                    setBlogId(response.data);
            } else {
                const payload = {
                        title: title,
                        content: content,
                        blogType: blogType,
                        id: blogID
                    }
                const response = await axios.patch(`${backend}/update-blog`, payload)
                console.log(response);

                if(blogType !== "draft")
                    navigate("/blog" + response.data);
                else
                {
                    setBlogId(response.data);
                    updateSingularBlog();
                }
            }

            
        } catch (error) {
            console.log(error);
        }
    }

    const updateSingularBlog = () => {
        let blogList = blogDrafts;

        for(var i = 0; i < blogList.length; i++)
        {
            if(blogList[i].id == blogID)
            {
                blogList[i].content = content;
                blogList[i].title = title;
                break;
            }
        }

        setBlogDrafts(blogList);
    }

    useEffect(() => {
        const getData = async () => {
            try{
                const payload = {
                        userId:  localStorage.getItem("currentLoginToken")
                    }
                const response = await axios.post(`${backend}/get-drafts`, payload)
                    
                setBlogDrafts(response.data);
            } catch(err) {
                console.error('Grab failed: ', err)
            }
        }

        getData();
    }, [backend])

    // To store last timestep
    let lastTime: number = 0;
    // To store time elapsed between frames
    let deltaTime: number = 0;

    // Function for the game loop that will be on loop forever.
    function gameLoop(currentTime: number): void {
        if(lastTime === 0)
            lastTime = currentTime;
        // Calculate deltaTime by subtracting the last timestamp from the current timestamp and converting it to seconds
        deltaTime = (currentTime - lastTime) / 1000;

        // Update lastTime with the current timestamp
        lastTime = currentTime;

        // Call the update function to update game objects based on deltaTime
        update(deltaTime);

        // Request the next frame by recursively calling gameLoop
        requestAnimationFrame(gameLoop);
    }

    // Function to update game logic
    function update(deltaTime: number): void {
        animateNotif(deltaTime);
        // Placeholder function to update game objects based on deltaTime
        // Example: object.position.x += object.velocity.x * deltaTime;
        // Example 2: generators.map((generator) => generator.update(deltaTime))
    }

    requestAnimationFrame(gameLoop);


    const animateNotif = (deltaTime: number) => { //I'll say the anim takes 2 secs for now
        if(currentAnimationTime > 0)
        {
            // const elapsed = Date.now() - lastCheckedTime;
            // SetCheckedTime(Date.now());
            SetAnimationTime(currentAnimationTime - deltaTime * 1000);
            const windowWidth = window.innerWidth;
            if(currentAnimationTime - deltaTime > 0)
                setNotifPosition(windowWidth / (2 - (currentAnimationTime - deltaTime)));
            // setNotifPosition(20);
            // console.log(currentAnimationTime);
        }
    }

    const trimMarkdown = (text: string) => {
        return text
                .replace(/\[([^\]]+)\([^)]+\)/g, "$1")  //remove links
                .replace(/[*_~`]/g, "")                 //remove styling
                .replace(/#+\s?/g, "")                  //remove headers
                .replace(/!\[.*?\]\(.*?\)/g, "");       //remove images
    }

    const trimContent = (text: string) => {
        return trimMarkdown(text).slice(0, 150)
    }

    return (
        <div className="w-full" onClick={() => SetAnimationTime(2)}>
            <div className="bg-lighter-black w-[calc(100%-225px)] min-h-[700px] border-2 border-blue-500 p-2 grid text-primary">
                <div className="w-full text-black ml-3 mt-2">
                    <div className="flex">
                        <input type="text" placeholder="Title:" className="p-3 text-[30px] mb-2" value={title} onChange={(e) => setTitle(e.target.value)}/>
                        <select className="h-[30px] mt-5 ml-5 bg-primary text-black" onChange={(e) => setBlogType(e.target.value)}>
                            <option value={"draft"}>draft</option>
                            <option value={"blog"}>blog</option>
                            <option value={"snippet"}>snippet</option>
                        </select>
                    </div>
                    <hr className="w-[500px] border-primary"/>
                    <div className="w-[calc(100%-30px)] mt-2 min-h-[300px]">
                        {mode == "writing"?
                            <>
                                <textarea className="p-3 w-full h-full min-h-[500px]" placeholder="Content:" value={content} onChange={(e) => setContent(e.target.value)} onKeyDown={(e) => {
                                    if(e.key === "Tab") {
                                        e.preventDefault();
                                        
                                        const textarea = e.currentTarget;
                                        const start = textarea.selectionStart;
                                        const end = textarea.selectionEnd;
                                        setContent(content.substring(0, start) + "          " + content.substring(end));
                                        setTimeout(() => {
                                            textarea.selectionStart = textarea.selectionEnd = start + 10;
                                        }, 0);
                                    }
                                }}/>
                            </>:
                        mode == "preview"?
                            <>
                                <div className="text-primary bg-bg-grey p-3 w-full h-full">
                                    <MarkDownBubble text={content}/>
                                </div>
                            </>:

                            <>
                            </>
                        }
                    </div>

                    <div className="flex mt-5">
                        <button className="bg-secondary-color p-2 rounded-[2px]" onClick={togglePreview}>Preview</button>
                        <button className="bg-link-color p-2 ml-3 rounded-[2px]" onClick={sendData}>Submit</button>
                    </div>
                </div>
            </div>

            <div className="flex flex-row p-3">
                {blogDrafts.map((item) => {
                    if(item.id !== blogID)
                    return(
                        <BlogDraftThumbail ID={item.id} openDraft={speculateDraft} title={item.title} body={trimContent(item.content)}/>
                    )
                })}

                {blogID !== undefined &&
                    <BlogDraftThumbail ID={undefined} openDraft={speculateDraft} title="New Blog?" body="-"/>
                }
            </div>

            {showBlogSelectModal && 
                <div className="w-[70%] h-[70%] fixed top-[15%] left-[15%] bg-black border-primary border-2 translate-[-50%] z-1 text-primary p-2 content-center">
                    <h1 className="place-self-center">Are you sure you want to set the current working blog to this?</h1>
                    <h1 className="place-self-center text-[12px] -mt-1">(will make you lose any unsaved work)</h1>
                    <div className="flex content-between place-self-center gap-4 mt-2">
                        <button className="rounded-md bg-red-600 text-black p-1 text-[10px] ml-2" onClick={() => setBlogSelectModal(false)}>Cancel</button>
                        <button className="rounded-md bg-primary text-black p-1 text-[10px] mr-2" onClick={loadDraft}>Continue</button>
                    </div>
                </div>
            }

            {currentAnimationTime >= 0 && 
                <div className="w-5 h-full bg-blue-500 fixed"
                    style={{top: 0, left: notifPosition}}>
                </div>
            }
            
        </div>
        
    )
}