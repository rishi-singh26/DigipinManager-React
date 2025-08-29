export class GeocodingUtil {
    static apiKey = import.meta.env.VITE_GOOGLE_GEOCODING_API_KEY as string | undefined

    static async getAddressFromLatLng(latitude: number | null, longitude: number | null): Promise<ReverseGeocodingResponse> {
        try {
            if (!this.apiKey) {
                return {address: '', message: 'Missing API Key', status: false};
            }

            if (!latitude || !longitude) {
                return {address: '', message: 'Missing coordinates', status: false};
            }

            const response = await fetch(
                `https://maps.googleapis.com/maps/api/geocode/json?latlng=${latitude},${longitude}&key=${this.apiKey}`
            );
            const data = await response.json();
            if (data.status === 'OK' && data.results.length > 0) {
                return {address: data.results[0].formatted_address, message: 'Success', status: true};
            } else {
                return {address: '', message: 'Address not found', status: false};
            }
        } catch (error: unknown) {
            console.log(error);
            return {address: '', message: 'Error fetching address', status: false};
        }
    }
}

type ReverseGeocodingResponse = {
    address: string;
    message: string;
    status: boolean;
};