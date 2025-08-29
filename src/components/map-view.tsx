import React from 'react'
import {GoogleMap, Marker, useJsApiLoader} from '@react-google-maps/api'
import {darkMapStyle} from "@/assets/dark-map-style.ts";
import DIGIPIN from "@/lib/digipin.ts";
import {useTheme} from "@/lib/context-providers/theme-provider.tsx";
import {useAppState} from "@/lib/context-providers/state-provider.tsx";
import {useDigipinStorage} from "@/lib/context-providers/digipin-storage-provider.tsx";

const containerStyle = {
    width: '100%',
    height: '100%',
}

const center = {lat: 28.612896, lng: 77.229519}
const defaultBounds = {
    south: 28.60841266061508,
    west: 77.22524355883026,
    north: 28.617379148019015,
    east: 77.23379444116974
}

function MapView() {
    const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined
    const {isLoaded} = useJsApiLoader({id: 'google-map-script', googleMapsApiKey: apiKey ?? ''});
    const [clickedCoords, setClickedCoords] = React.useState<google.maps.LatLng | null>(null)
    const {isDark} = useTheme()
    const {updateDigipin, setMap} = useAppState();
    const {digipins, favouriteDigipins} = useDigipinStorage()

    const onLoad = React.useCallback(function callback(map: google.maps.Map) {
        const bounds = new window.google.maps.LatLngBounds(defaultBounds)
        map.fitBounds(bounds)

        setMap(map)
    }, [setMap])

    const onUnmount = React.useCallback(function callback() {
        setMap(null)
    }, [setMap])

    const handleMapClick = async (event: google.maps.MapMouseEvent) => {
        const coords = event.latLng;
        if (coords) {
            setClickedCoords(coords);
            const lat = coords.lat();
            const lng = coords.lng();
            const digipin = DIGIPIN.getDIGIPINFromLatLon(lat, lng)
            updateDigipin(digipin, lat, lng);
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
            {clickedCoords && <Marker position={clickedCoords}/>}
            {[...digipins, ...favouriteDigipins].map((pin) => (
                <Marker
                    key={pin.id}
                    position={{lat: pin.latitude, lng: pin.longitude}}
                />
            ))}
        </GoogleMap>
    ) : (
        <></>
    )
}

export default React.memo(MapView)