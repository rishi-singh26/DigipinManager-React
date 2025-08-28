import * as React from "react";
import {createContext, useContext, useMemo, useState} from "react"

type OverlayProviderProps = {
    children: React.ReactNode
}

type OverlayProviderState = {
    deleteConfirmation: boolean,
    setDeleteConfirmation: (value: boolean) => void,
}

const initialState: OverlayProviderState = {
    deleteConfirmation: false,
    setDeleteConfirmation: () => null,
}

const OverlayProviderContext = createContext<OverlayProviderState>(initialState)

export function OverlayProvider({children, ...props}: OverlayProviderProps) {
    const [deleteConfirmation, setDeleteConfirmation] = useState<boolean>(false);

    const value = useMemo<OverlayProviderState>(() => ({
        deleteConfirmation,
        setDeleteConfirmation,
    }), [deleteConfirmation])

    return (
        <OverlayProviderContext.Provider {...props} value={value}>
            {children}
        </OverlayProviderContext.Provider>
    )
}

// eslint-disable-next-line react-refresh/only-export-components
export const useOverlay = () => {
    const context = useContext(OverlayProviderContext)

    if (context === undefined)
        throw new Error("useOverlay must be used within a ThemeProvider")

    return context
}