import MarkdownIt from "markdown-it";
import attrs from "markdown-it-attrs";


interface MarkDownBubble {
    text: string;
}


const MarkDownBubble: React.FC<MarkDownBubble> = ({text}) => {
    const md = MarkdownIt({
        html:true,
        breaks:true,
    });

    md.renderer.rules.link_open = function (tokens, idx, options, env, self) {
        const href = tokens[idx].attrGet("href");

        if(href) {
            try {
                const url = new URL(href);
                let contentID = "";

                if(url.hostname === "youtu.be")
                    contentID = url.pathname.slice(1);
                else if(["youtube.com", "www.youtube.com", "m.youtube.com"].includes(url.hostname))
                    contentID = url.searchParams.get("v") || "";

                // Validate the YouTube video ID.
                if (/^[a-zA-Z0-9_-]{11}$/.test(contentID)) {
                    return `<div class="youtube-embed">
                        <iframe
                            src="https://www.youtube-nocookie.com/embed/${contentID}"
                            title="YouTube video player"
                            allowfullscreen
                            loading="lazy">
                        </iframe>
                    </div>`;
                }
            } catch (err) {
               console.log("Had error parsing: ", err); 
            }
        }

        if(!tokens[idx].attrGet("class")) {
            tokens[idx].attrPush([
                "class",
                href?.startsWith("https://") ? "text-link-color" : "text-secondary-color"
            ])
        }

        return self.renderToken(tokens, idx, options);
    }

    md.renderer.rules.image = function (tokens, idx, options, env, self) {
        tokens[idx].attrPush(["class", "w-full"]);
        return self.renderToken(tokens, idx, options);
    }

    md.use(attrs);
    
    //_italacize_ **bold** *italacize* ~~strikethrough~~
    //writing {className} right next to any text enclosure can apply classes

    return(
        <div dangerouslySetInnerHTML={{__html: md.render(text)}}/>
    )
} // className="text-primary bg-bg-grey p-3 w-full h-full"

export default MarkDownBubble;