import { useNavigate } from "react-router-dom";

interface BlogPostThumbail {
    Title: string;
    BodyText: string;
}

const BlogPostThumbail: React.FC<BlogPostThumbail> = ({Title, BodyText}) => {
    const navigate = useNavigate();

    const sendToPage = () => {
        navigate("/blog/" + Title.replace(/ /g, "-"));
    }

    return(
        <div className={"bg-off-black text-blue-500 border-2 rounded-md border-blue-500 p-3 min-h-[40%] max-h-[100%] w-[30%]"} onClick={sendToPage}>
            <h1 className="text-[30px]">{Title}</h1>
            <hr className="border-blue-500 w-[70%] border-1"/>
            <p>{BodyText}...</p>
        </div>
    )
}

export default BlogPostThumbail;