import React from 'react'
import {GoogleMap, Marker, useJsApiLoader} from '@react-google-maps/api'
import {darkMapStyle} from "@/assets/dark-map-style.ts";
import DIGIPIN from "@/lib/digipin.ts";
import {useTheme} from "@/components/theaming/theme-provider.tsx";
import { useDigipinStorage } from "@/components/storage/digipin-storage-provider.tsx";

const containerStyle = {
    width: '100%',
    height: '100%',
}

const center = {
    lat: 28.612896,
    lng: 77.229519,
}

function MyComponent() {
    const { add } = useDigipinStorage();
    const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined

    const { isLoaded } = useJsApiLoader({ id: 'google-map-script', googleMapsApiKey: apiKey ?? '' });

    const [map, setMap] = React.useState<google.maps.Map | null>(null)
    const [clickedCoords, setClickedCoords] = React.useState<google.maps.LatLng | null>(null)
    const [clickedLocDIGIPIN, setClickedLocDIGIPIN] = React.useState<string>("")
    const { isDark } = useTheme()

    const onLoad = React.useCallback(function callback(map: google.maps.Map) {
        const bounds = new window.google.maps.LatLngBounds({south: 28.60841266061508, west: 77.22524355883026, north: 28.617379148019015, east: 77.23379444116974})
        map.fitBounds(bounds)

        setMap(map)
    }, [])

    const onUnmount = React.useCallback(function callback(map: google.maps.Map) {
        setMap(null)
    }, [])

    const handleMapClick = async (event: google.maps.MapMouseEvent) => {
        const coords = event.latLng;
        if (coords) {
            setClickedCoords(coords);
            const lat = coords.lat();
            const lng = coords.lng();
            const digipin = DIGIPIN.getDIGIPINFromLatLon(lat, lng)
            setClickedLocDIGIPIN(digipin);
            // try {
            //     await add({ id: digipin, address: "", latitude: lat, longitude: lng });
            // } catch (e) {
            //     console.error("Failed to save digipin", e);
            // }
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
                styles: isDark ? darkMapStyle : null
            }}
            onClick={handleMapClick}
        >
            {clickedCoords && <Marker position={clickedCoords} />}
        </GoogleMap>
    ) : (
        <></>
    )
}

export default React.memo(MyComponent)