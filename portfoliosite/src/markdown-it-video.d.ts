declare module "markdown-it-video" {
    import MarkdownIt from "markdown-it";

    interface VideoOptions {
        youtube?: {
            width?: number;
            height?: number;
            nocookie?: boolean;
        };
        vimeo?: {
            width?: number;
            height?: number;
        };
    }

    function video(
        md: MarkdownIt,
        options?: VideoOptions
    ): void;

    export default video;
}