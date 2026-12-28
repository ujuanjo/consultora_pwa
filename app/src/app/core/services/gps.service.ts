// https://developer.mozilla.org/en-US/docs/Web/API/Geolocation/getCurrentPosition
import { Injectable } from '@angular/core';
import proj4 from 'proj4';

export interface CoordenadaUtm {
    utm_este: number;
    utm_norte: number;
    huso_geografico: string;
    precision_gps: number;
    datum: string;
}

@Injectable({ providedIn: 'root' })
    
    export class GpsService {
        obtenerCoordenadasUtm(): Promise<CoordenadaUtm> {
            return new Promise((resolve, reject) => {
            if (!navigator.geolocation) {
                reject(
                new Error('Tu navegador o dispositivo no soporta geolocalización.'),
                );
                return;
            }

            navigator.geolocation.getCurrentPosition(
                (position) => {
                const { latitude, longitude, accuracy } = position.coords;
                const resultado = this.convertirLatLonAUtm(
                    latitude,
                    longitude,
                    accuracy,
                );
                resolve(resultado);
                },
                (error) => {
                switch (error.code) {
                    case error.PERMISSION_DENIED:
                    reject(
                        new Error(
                        'Permiso de ubicación denegado. Activa el GPS en el navegador.',
                        ),
                    );
                    break;
                    case error.POSITION_UNAVAILABLE:
                    reject(new Error('Señal GPS no disponible en este momento.'));
                    break;
                    case error.TIMEOUT:
                    reject(
                        new Error('Tiempo de espera agotado al obtener señal GPS.'),
                    );
                    break;
                    default:
                    reject(
                        new Error('Error desconocido al obtener coordenadas GPS.'),
                    );
                }
                },
                {
                enableHighAccuracy: true,
                timeout: 15000,
                maximumAge: 0,
                },
            );
            });
    }

    convertirLatLonAUtm(lat: number, lon: number, accuracy = 0): CoordenadaUtm {
        // Cálculo estándar de zona UTM (1 a 60). En Chile continental: 18 o 19.
        const zona = Math.floor((lon + 180) / 6) + 1;
        const hemisferio = lat < 0 ? '+south' : '';
        const letraBanda = lat < 0 ? 'H' : 'N'; // 18H / 19H estándar en Chile

        const projUtm = `+proj=utm +zone=${zona} ${hemisferio} +datum=WGS84 +units=m +no_defs`;
        const [este, norte] = proj4('WGS84', projUtm, [lon, lat]);

        return {
            utm_este: Number(este.toFixed(2)),
            utm_norte: Number(norte.toFixed(2)),
            huso_geografico: `${zona}${letraBanda}`,
            precision_gps: Number(accuracy.toFixed(2)),
            datum: 'WGS84',
        };
    }
}
