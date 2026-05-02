import { useEffect, useRef, useState } from "react";
import { Html5Qrcode } from "html5-qrcode";
import toast from "react-hot-toast";
import { fetchProduct } from "./api";
import type { Product } from "./types";

interface BarcodeScannerModalProps {
    isOpen: boolean;
    onClose: () => void;
    onProduct: (product: Product) => void;
}

export default function BarcodeScannerModal({
    isOpen,
    onClose,
    onProduct,
}: BarcodeScannerModalProps) {
    const scannerRef = useRef<Html5Qrcode | null>(null);
    const [scanning, setScanning] = useState(false);
    const scannedRef = useRef(false);
    const mountedRef = useRef(false);

    useEffect(() => {
        if (!isOpen) return;

        mountedRef.current = true;
        scannedRef.current = false;
        const scanner = new Html5Qrcode("barcode-reader");
        scannerRef.current = scanner;

        scanner
            .start(
                { facingMode: "environment" },
                { fps: 10, qrbox: { width: 250, height: 150 } },
                async (decodedText) => {
                    if (scannedRef.current) return;
                    scannedRef.current = true;

                    try {
                        await scanner.stop();
                    } catch {
                        /* already stopped */
                    }
                    if (mountedRef.current) setScanning(false);

                    toast.loading("Fetching product…", { id: "barcode-fetch" });
                    let product: Product;
                    try {
                        product = await fetchProduct(decodedText);
                    } catch {
                        toast.error("Product not found for that barcode.", {
                            id: "barcode-fetch",
                        });
                        if (!mountedRef.current) return;
                        scannedRef.current = false;
                        // restart scanning
                        try {
                            await scanner.start(
                                { facingMode: "environment" },
                                { fps: 10, qrbox: { width: 250, height: 150 } },
                                () => { },
                                () => { }
                            );
                            if (mountedRef.current) setScanning(true);
                        } catch {
                            /* camera issues */
                        }
                        return; // exit early
                    }

                    // If we made it here, fetch succeeded!
                    toast.success(`Found: ${product.product_name}`, {
                        id: "barcode-fetch",
                    });
                    if (mountedRef.current) {
                        onProduct(product);
                        onClose();
                    }
                },
                () => {
                    /* scan error — keep trying */
                }
            )
            .then(() => {
                if (mountedRef.current) setScanning(true);
            })
            .catch(() => {
                toast.error("Camera access denied or unavailable.");
                if (mountedRef.current) onClose();
            });

        return () => {
            mountedRef.current = false;
            scanner
                .stop()
                .catch(() => { })
                .finally(() => {
                    scanner.clear();
                });
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isOpen]);

    if (!isOpen) return null;

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm animate-fade-in"
            onClick={onClose}
            role="dialog"
            aria-modal="true"
            aria-label="Barcode scanner"
            onKeyDown={(e) => e.key === "Escape" && onClose()}
        >
            <div
                className="relative bg-white dark:bg-gray-900 rounded-2xl p-6 mx-4 max-w-md w-full shadow-2xl border border-gray-200 dark:border-gray-700"
                onClick={(e) => e.stopPropagation()}
            >
                <button
                    onClick={onClose}
                    aria-label="Close scanner"
                    className="absolute top-3 right-3 w-8 h-8 rounded-full bg-gray-200 dark:bg-gray-800 flex items-center justify-center text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition"
                >
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                </button>

                <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4 flex items-center gap-2">
                    <span>📷</span> Scan Barcode
                </h2>

                <div
                    id="barcode-reader"
                    className="w-full rounded-xl overflow-hidden bg-gray-100 dark:bg-black"
                    style={{ minHeight: 250 }}
                />

                {scanning && (
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-3 text-center animate-pulse">
                        Point your camera at an EAN-13 barcode…
                    </p>
                )}
            </div>
        </div>
    );
}
