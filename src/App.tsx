import { useState } from "react";
import { open } from "@tauri-apps/plugin-dialog";
import { readFile } from "@tauri-apps/plugin-fs";
import "./App.css";
import Toolbar from "./components/Toolbar";
import Workspace from "./components/Workspace";
import PianoDock from "./components/PianoDock";

function App() {
    const [pdfData, setPdfData] = useState<Uint8Array | null>(null);

    async function handleOpenPdf() {
        const filePath = await open({
            multiple: false,
            filters: [{ name: "PDF", extensions: ["pdf"] }],
        });

        if (typeof filePath === "string") {
            const data = await readFile(filePath);
            setPdfData(data);
        } else {
            return null;
        }
    }

    return (
        <div className="app-main">
            <Toolbar onOpenPdf={handleOpenPdf} />
            <Workspace pdfData={pdfData} />
            <PianoDock />
        </div>
    );
}

export default App;
