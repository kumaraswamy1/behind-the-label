import React from "react";

interface ErrorBoundaryState {
    hasError: boolean;
    error: Error | null;
}

export class ErrorBoundary extends React.Component<
    { children: React.ReactNode },
    ErrorBoundaryState
> {
    constructor(props: { children: React.ReactNode }) {
        super(props);
        this.state = { hasError: false, error: null };
    }

    static getDerivedStateFromError(error: Error): ErrorBoundaryState {
        return { hasError: true, error };
    }

    componentDidCatch(error: Error, info: React.ErrorInfo) {
        console.error("[ErrorBoundary]", error, info.componentStack);
    }

    render() {
        if (this.state.hasError) {
            return (
                <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-950 p-6">
                    <div className="max-w-md text-center space-y-4">
                        <div className="text-5xl">😵</div>
                        <h1 className="text-xl font-bold text-gray-800 dark:text-gray-200">
                            Something went wrong
                        </h1>
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                            {this.state.error?.message || "An unexpected error occurred."}
                        </p>
                        <button
                            onClick={() => window.location.reload()}
                            className="
                                px-4 py-2 rounded-xl text-sm font-medium
                                bg-brand-500 text-white hover:bg-brand-600
                                transition-colors shadow-md
                            "
                        >
                            Reload page
                        </button>
                    </div>
                </div>
            );
        }

        return this.props.children;
    }
}
