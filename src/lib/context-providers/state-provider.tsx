import * as React from "react";
import {createContext, useContext, useMemo, useState} from "react"
import {GeocodingUtil} from "@/lib/utils/geocoding-util.ts";

type StateProviderProps = {
    children: React.ReactNode
}

type StateProviderState = {
    map: google.maps.Map | null,
    setMap: (map: google.maps.Map | null) => void,
    latitude: number | null,
    setLatitude: (latitude: number | null) => void,
    longitude: number | null,
    setLongitude: (longitude: number | null) => void,
    digipin: string,
    setDigipin: (digipin: string) => void,
    address: string,
    setAddress: (address: string) => void
    searchText: string,
    setSearchText: (searchText: string) => void
    anyError: string | null,
    setAnyError: (anyError: string) => void
    updateDigipin: (digipin: string, latitude: number, longitude: number) => void
}

const initialState: StateProviderState = {
    map: null,
    setMap: () => null,
    latitude: null,
    setLatitude: () => null,
    longitude: null,
    setLongitude: () => null,
    digipin: "",
    setDigipin: () => null,
    address: "",
    setAddress: () => null,
    searchText: "",
    setSearchText: () => null,
    anyError: null,
    setAnyError: () => null,
    updateDigipin: () => null,
}

const StateProviderContext = createContext<StateProviderState>(initialState)

export function StateProvider({children, ...props}: StateProviderProps) {
    const [map, setMap] = useState<google.maps.Map | null>(null);
    const [digipin, setDigipin] = useState<string>("");
    const [address, setAddress] = useState<string>("");
    const [searchText, setSearchText] = useState<string>("");
    const [anyError, setAnyError] = useState<string | null>(null);
    const [latitude, setLatitude] = React.useState<number | null>(null);
    const [longitude, setLongitude] = React.useState<number | null>(null);

    const updateDigipin = (digipin: string, latitude: number, longitude: number) => {
        setDigipin(digipin);
        setLatitude(latitude);
        setLongitude(longitude);

        // Get address from lat/lng
        GeocodingUtil.getAddressFromLatLng(latitude, longitude).then((response) => {
            if (response.status) {
                setAddress(response.address);
            } else {
                setAnyError(response.message);
            }
        })
    }

    const value = useMemo<StateProviderState>(() => ({
        map,
        setMap,
        latitude,
        setLatitude,
        longitude,
        setLongitude,
        digipin,
        setDigipin,
        address,
        setAddress,
        searchText,
        setSearchText,
        anyError,
        setAnyError,
        updateDigipin,
    }), [digipin, address, searchText, anyError, latitude, longitude, map])

    return (
        <StateProviderContext.Provider {...props} value={value}>
            {children}
        </StateProviderContext.Provider>
    )
}

// eslint-disable-next-line react-refresh/only-export-components
export const useAppState = () => {
    const context = useContext(StateProviderContext)

    if (context === undefined)
        throw new Error("useAppState must be used within a ThemeProvider")

    return context
}