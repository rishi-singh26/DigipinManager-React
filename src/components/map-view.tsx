import React from 'react'
import {GoogleMap, Marker, useJsApiLoader} from '@react-google-maps/api'
import {darkMapStyle} from "@/assets/dark-map-style.ts";
import DIGIPIN from "@/lib/digipin.ts";
import {useTheme} from "@/components/theaming/theme-provider.tsx";

const containerStyle = {
    width: '100%',
    height: '100%',
}

const center = {
    lat: 20.5,
    lng: 81.5,
}

function MyComponent() {
    const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined

    const { isLoaded } = useJsApiLoader({ id: 'google-map-script', googleMapsApiKey: apiKey ?? '' });

    const [map, setMap] = React.useState<google.maps.Map | null>(null)
    const [clickedCoords, setClickedCoords] = React.useState<google.maps.LatLng | null>(null)
    const [clickedLocDIGIPIN, setClickedLocDIGIPIN] = React.useState<string>("")
    const { theme } = useTheme()

    const onLoad = React.useCallback(function callback(map: google.maps.Map) {
        const bounds = new window.google.maps.LatLngBounds(center)
        map.fitBounds(bounds)

        setMap(map)
    }, [])

    const onUnmount = React.useCallback(function callback(map: google.maps.Map) {
        setMap(null)
    }, [])

    const handleMapClick = (event: google.maps.MapMouseEvent) => {
        const coords = event.latLng;
        if (coords) {
            setClickedCoords(coords);
            const digipin = DIGIPIN.getDIGIPINFromLatLon(coords.lat(), coords.lng())
            setClickedLocDIGIPIN(digipin);
            console.log(digipin);
        }
    }

    if (!apiKey) {
        console.warn('VITE_GOOGLE_MAPS_API_KEY is not set. Google Map will not load without a valid API key.')
    }

    return isLoaded ? (
        <GoogleMap
            mapContainerStyle={containerStyle}
            center={center}
            zoom={10}
            onLoad={onLoad}
            onUnmount={onUnmount}
            options={{
                styles: theme === "dark" ? darkMapStyle : null
            }}
            onClick={handleMapClick}
            onDblClick={() => {
                console.log('DB clicked')
            }}
        >
            {clickedCoords && <Marker position={clickedCoords} />}
        </GoogleMap>
    ) : (
        <></>
    )
}

export default React.memo(MyComponent)