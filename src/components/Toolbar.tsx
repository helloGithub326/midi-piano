function Toolbar() {
    return (
        <header className="toolbar">
            <button onClick={() => console.log("TET")}>
                TEST
            </button>

            <select defaultValue="">
                <option value="" disabled>
                    MIDI Port: None
                </option>
            </select>
        </header>
    );
}

export default Toolbar;
