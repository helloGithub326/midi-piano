import PDFViewer from "./PDFViewer.tsx";

interface WorkspaceProps {
    pdfData: Uint8Array | null;
}

function Workspace({ pdfData }: WorkspaceProps) {
    return (
        <div className="workspace">
            {(pdfData) ? <PDFViewer pdfData={pdfData} /> : ""}
            <div className="tools">Tools</div>
        </div>
    );
}

export default Workspace;
