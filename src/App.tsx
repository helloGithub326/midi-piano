import { useState } from "react";
import "./App.css";
import Toolbar from "./components/Toolbar";
import Workspace from "./components/Workspace";
import PianoDock from "./components/PianoDock";

function App() {
    return (
        <div className="app-main">
            <Toolbar />
            <Workspace />
            <PianoDock />
        </div>
    );
}

export default App;
