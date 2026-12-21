


export default function BlogDraftThumbail({ID, openDraft, title, body}: {ID: number | undefined, openDraft: (index: number | undefined) => void, title: string, body: string}) {


    return (
        <div className="border-primary border-2 w-[250px] h-[200px] mr-5 text-primary p-2 pt-[1px] flex-shrink-0 cursor-pointer" onClick={() => openDraft(ID)}>
            <h2 className="text-[30px]">{title}</h2>
            <p>{body}</p>
        </div>
    )
}