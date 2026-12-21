import MarkdownIt from "markdown-it";
import attrs from "markdown-it-attrs";
import bracketedSpans from "markdown-it-bracketed-spans";


interface MarkDownBubble {
    text: string;
}


const MarkDownBubble: React.FC<MarkDownBubble> = ({text}) => {
    const md = MarkdownIt({
        html:true,
        breaks:true,
    });

    md.block.ruler.disable("code");

    md.renderer.rules.link_open = function (tokens, idx, options, env, self) {
        const href = tokens[idx].attrGet("href");

        if(!tokens[idx].attrGet("class")) {
            tokens[idx].attrPush([
                "class",
                href?.startsWith("https://") ? "text-link-color" : "text-secondary-color"
            ])
        }

        return self.renderToken(tokens, idx, options);
    }

    md.renderer.rules.image = function (tokens, idx, options, env, self) {
        // tokens[idx].attrPush(["class", "w-full"]);

        const token = tokens[idx];
        const display = token.attrGet("display");
        if (display === "inline") {
            token.attrSet(
                "class",
                "inline-block h-6 w-auto align-middle"
            );
        } else if (display === "block") {
            token.attrSet(
                "class",
                "block w-full object-cover mt-2"
            );
        } else {
            token.attrSet(
                "class",
                "block w-full object-cover mt-2"
            );
        }

        if(token.attrs) {
            token.attrs = token.attrs.filter(
                ([name]) => name !== "display"
            );
        }

        return self.renderToken(tokens, idx, options);
    }

    md.use(preserveIndentation);
    md.use(youtubeEmbed);
    md.use(bracketedSpans);
    md.use(attrs);
    md.use(customColors);
    
    //_italacize_ **bold** *italacize* ~~strikethrough~~
    //writing {className} right next to any text enclosure can apply classes
    return(
        <div className="break-words" dangerouslySetInnerHTML={{__html: md.render(text)}}/>
    )
} // className="text-primary bg-bg-grey p-3 w-full h-full"

export default MarkDownBubble;

function preserveIndentation(md: MarkdownIt) {
    md.core.ruler.before("block", "preserve_tab_indentation", (state) => {
        state.src = state.src.replace(
            /^( {4,})/gm,
            (indent) => "\u00A0".repeat(indent.length)
        )
    })
}

function youtubeEmbed(md: MarkdownIt) {
    md.core.ruler.after("inline", "youtube_embed", (state) => {
        for(const block of state.tokens) {
            if(block.type !== "inline" || !block.children)
                continue;
            
            const children = block.children;
            for(let i = 0; i < children.length; i++) {
                const token = children[i];

                if(token.type !== "link_open")
                    continue;

                const previous = children[i - 1];
                if(!previous || previous.type !== "text" || !previous.content.endsWith("@"))
                    continue;
                
                try {
                    const href = token.attrGet("href");
                    if(!href)
                        continue;
                    
                    const url = new URL(href);
                    let videoID = ""
                    
                    switch(url.hostname.replace(/^www\./, "")) {
                        case "youtu.be":
                            videoID = url.pathname.split("/")[1] || "";
                            break;
                        case "youtube.com":
                            if(url.pathname === "/watch") 
                                videoID = url.searchParams.get("v") || "";
                            else if(url.pathname.startsWith("/embed/"))
                                videoID = url.pathname.split("/")[2] || "";
                            else if(url.pathname.startsWith("/shorts/"))
                                videoID = url.pathname.split("/")[2] || "";
                            break;
                    }
                    

                    if (!/^[a-zA-Z0-9_-]{11}$/.test(videoID))
                        continue;

                    const closingIndex = children.findIndex(
                    (child, index) =>
                        index > i && child.type === "link_close"
                );

                if (closingIndex === -1)
                    continue;
                
                const embedToken = new state.Token(
                    "html_inline",
                    "",
                    0
                );

                embedToken.content = `
                    <iframe
                    class="block w-full aspect-video border-0"
                    src="https://www.youtube-nocookie.com/embed/${videoID}"
                    title="YouTube video player"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowfullscreen
                    loading="lazy">
                    </iframe>
                `;

                previous.content = previous.content.slice(0, -1); //to remove the @

                children.splice(
                    i,
                    closingIndex - i + 1,
                    embedToken
                );

                } catch (err) {
                    console.log("error occured: ", err)
                }
                
            }
        }
    })
}

function customColors(md: MarkdownIt) {
    md.core.ruler.push("custom_colors", (state) => {
        for (const block of state.tokens) {
            if (block.type !== "inline" || !block.children) {
                continue;
            }

            for (const token of block.children) {

                // Only modify opening span tokens.
                if (token.type !== "span_open") {
                    continue;
                }

                // Retrieve our custom attributes.
                const color = token.attrGet("color");
                const background = token.attrGet("background");

                if (!color && !background) {
                    continue;
                }

                // Build the CSS styles.
                const styles: string[] = [];

                if (color) {
                    styles.push(`color: ${color}`);
                }

                if (background) {
                    styles.push(`background-color: ${background}`);
                }

                // Apply the styles to the span.
                token.attrSet("style", styles.join("; "));

                // Remove the original custom attributes.
                if (token.attrs) {
                    token.attrs = token.attrs.filter(
                        ([name]) => name !== "color" && name !== "background"
                    );
                }
            }
        }
    });
}


// just to build a color pallate:
// - FF0000
// - FFA500
// - FFFF00
// - 00FF00
// - 4169E1
// - 

// - ADD8E6
// - EE82EE
// - 4B0082
// - 800080
// - 663399