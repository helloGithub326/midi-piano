interface ToolbarProps {
    onOpenPdf: () => void;
}

function Toolbar({ onOpenPdf }: ToolbarProps) {
    return (
        <header className="toolbar">
            <button onClick={onOpenPdf}>Open PDF</button>

            <button>Test</button>
            <select defaultValue="">
                <option value="" disabled>
                    MIDI Port: None
                </option>
            </select>
        </header>
    );
}

export default Toolbar;
