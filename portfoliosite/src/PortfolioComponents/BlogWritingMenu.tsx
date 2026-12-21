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

export default function BlogWritingMenu() {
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
    const [currentAnimationTime, SetAnimationTime] = useState(200);
    const [notifPosition, setNotifPosition] = useState(0);
    const [currentBlogScrolls, setBlogScrolls] = useState(0);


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
                    addBlogToHeldList(response.data);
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

            SetAnimationTime(200);
        } catch (error) {
            console.log(error);
        }
    }

    const addBlogToHeldList = (blog: Blog) => {
        let blogList = blogDrafts;
        blogList.push(blog);
        setBlogId(blog.id);
        setBlogDrafts(blogList);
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

    useEffect(() => {
        if(currentAnimationTime <= 0)
            return;
        
        let startTime: number | undefined;
        let frame: number;

        const duration = currentAnimationTime; //Not how I initially intended to use currentAnimationTime, but I guess it works, lol

        const animateNotif = (timestamp: number) => {
            if(startTime === undefined)
                startTime = timestamp;

            const elapsed = startTime - timestamp;
            const progress = elapsed / duration;
            // console.log(progress);


            const windowWidth = window.innerWidth;
                setNotifPosition(windowWidth * (1 + progress));

            if(-progress < 1)
                frame = requestAnimationFrame(animateNotif);
            else
                SetAnimationTime(0);
        }

        frame = requestAnimationFrame(animateNotif);
        return () => cancelAnimationFrame(frame);
    }, [currentAnimationTime])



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
        <div className="w-full">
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

            <div className="w-[calc(100%-225px)] flex flex-row">
                <div className="border-2 border-primary  mt-2 h-[200px] w-10" onClick={() => setBlogScrolls((e) => e - 1)}> </div>

                <div className=" overflow-hidden">
                    <div className="flex flex-row p-3" style={{transform: `translateX(-${250 * currentBlogScrolls}px)`}}>
                        {blogDrafts.map((item) => {
                            if(item.id !== blogID)
                            return(
                                <BlogDraftThumbail key={item.id} ID={item.id} openDraft={speculateDraft} title={item.title} body={trimContent(item.content)}/>
                            )
                        })}

                        {blogID !== undefined &&
                            <BlogDraftThumbail key={undefined} ID={undefined} openDraft={speculateDraft} title="New Blog?" body="-"/>
                        }
                    </div>
                </div>

                <div className="border-2 border-primary  mt-2 h-[200px] w-10" onClick={() => setBlogScrolls((e) => e + 1)}> </div>
            </div>

            <div className="border-primary border-2 w-[calc(100%-225px)] h-7 mb-20 text-primary text-center cursor-pointer">
                <p>View all Blogs</p>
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

            {currentAnimationTime > 0 && 
                <div className="w-5 h-full bg-blue-500 fixed"
                    style={{top: 0, left: notifPosition}}>
                </div>
            }
            
        </div>
        
    )
}