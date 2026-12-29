import { useState, useRef, useEffect } from "react";
import * as pdfjsLib from "pdfjs-dist";
import pdfWorker from "pdfjs-dist/build/pdf.worker.min.mjs?url";

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorker;

interface PDFPageProps {
    pdfDocument: pdfjsLib.PDFDocumentProxy;
    pageNumber: number;
    scale: number;
}

function PDFPage({ pdfDocument, pageNumber, scale }: PDFPageProps) {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        if (!canvasRef.current) return;
        let renderTask: pdfjsLib.RenderTask | null = null;

        async function renderPage() {
            const page = await pdfDocument.getPage(pageNumber);
            const viewport = page.getViewport({ scale });
            const canvas = canvasRef.current;
            if (!canvas) return;

            const context = canvas.getContext("2d");
            if (context === null) return;

            canvas.width = viewport.width;
            canvas.height = viewport.height;
            renderTask = page.render({ canvasContext: context, canvas, viewport });

            try {
                await renderTask.promise;
            } catch (error) {
                if (error instanceof pdfjsLib.RenderingCancelledException) {
                    return;
                }
            }
        }

        renderPage();

        return () => {
            renderTask?.cancel();
        };
    }, [pdfDocument, pageNumber, scale]);

    return <canvas className="pdf-canvas" ref={canvasRef}></canvas>;
}

interface PDFViewerProps {
    pdfData: Uint8Array;
}

function PDFViewer({ pdfData }: PDFViewerProps) {
    const [pdfDocument, setPdfDocument] = useState<pdfjsLib.PDFDocumentProxy | null>(null);
    const [currentPage, setCurrentPage] = useState<number>(1);
    const [totalPages, setTotalPages] = useState<number>(0);
    const [scale, setScale] = useState<number>(1.0);
    const [isTwoPage, setIsTwoPage] = useState<boolean>(false);

    const pageRefs = useRef<Record<number, HTMLDivElement | null>>({});

    useEffect(() => {
        async function loadPdf() {
            const pdfDoc = await pdfjsLib.getDocument({ data: pdfData.slice() }).promise;
            setPdfDocument(pdfDoc);
            setTotalPages(pdfDoc.numPages);
            setCurrentPage(1);
        }

        loadPdf();
    }, [pdfData]);

    function goToPage(targetPage: number) {
        const clamped = Math.max(1, Math.min(targetPage, totalPages));
        setCurrentPage(clamped);
        pageRefs.current[clamped]?.scrollIntoView({
            behavior: "smooth",
            block: "start",
        });
    }

    const pageRows: number[][] = [];
    const step = isTwoPage ? 2 : 1;

    for (let i = 1; i <= totalPages; i += step) {
        if (isTwoPage && (i + 1 <= totalPages)) {
            pageRows.push([i, i + 1]);
        } else {
            pageRows.push([i]);
        }
    }

    return (
        <div className="pdf-viewer">
            <div className="pdf-toolbar">
                <div className="pdf-toolbar-group">
                    <button
                        onClick={() => goToPage(currentPage - step)}
                        disabled={currentPage <= 1}
                    >
                        ←
                    </button>
                    <button
                        onClick={() => goToPage(currentPage + step)}
                        disabled={isTwoPage ? currentPage + 1 >= totalPages : currentPage >= totalPages}
                    >
                        →
                    </button>
                    <button
                        onClick={() => setIsTwoPage((prev) => !prev)}
                        className={isTwoPage ? "active" : ""}
                    >
                        <svg
                            width="24"
                            height="24"
                            viewBox="0 0 24 24"
                            xmlns="http://www.w3.org/2000/svg"
                        >
                            <path fill="currentColor" d="M4 20q-.825 0-1.412-.587T2 18V6q0-.825.588-1.412T4 4h16q.825 0 1.413.588T22 6v12q0 .825-.587 1.413T20 20zm0-2h7V6H4zm9 0h7V6h-7zm-8-2h5v-2H5zm0-3h5v-2H5zm0-3h5V8H5zm9 6h5v-2h-5zm0-3h5v-2h-5zm0-3h5V8h-5zm-3 8V6z" />
                        </svg>
                    </button>
                </div>

                <div className="pdf-toolbar-group">
                    <input
                        type="number"
                        value={currentPage}
                        min={1}
                        max={totalPages}
                        onChange={(e) => {
                            const pageNum = parseInt(e.target.value, 10);
                            if (!isNaN(pageNum) && pageNum >= 1 && pageNum <= totalPages) {
                                goToPage(pageNum);
                            }
                        }}
                    />
                    <span className="pdf-page-total"> / {totalPages}</span>
                </div>

                <div className="pdf-toolbar-group">
                    <span className="pdf-zoom-level">{Math.round(scale * 100)}%</span>
                    <button
                        onClick={() => setScale((prev) => Math.max(Number((prev - 0.1).toFixed(1)), 0.2))}
                        disabled={scale <= 0.2}
                    >
                        -
                    </button>
                    <button
                        onClick={() => setScale((prev) => Math.min(Number((prev + 0.1).toFixed(1)), 3))}
                        disabled={scale >= 3}
                    >
                        +
                    </button>
                </div>
            </div>

            <div className="pdf-canvas-container">
                {pdfDocument && pageRows.map((row, rowIndex) => (
                    <div key={rowIndex} className="pdf-page-row">
                        {row.map((pageNum) => (
                            <div
                                key={pageNum}
                                ref={(pageRef) => {
                                    pageRefs.current[pageNum] = pageRef;
                                }}
                            >
                                <PDFPage
                                    pdfDocument={pdfDocument}
                                    pageNumber={pageNum}
                                    scale={scale}
                                />
                            </div>
                        ))}
                    </div>
                ))}
            </div>
        </div>
    );
}

export default PDFViewer;
