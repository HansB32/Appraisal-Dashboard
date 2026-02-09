
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React, { useEffect, useRef } from 'react';
import { Order } from '../types';

declare var L: any; // Leaflet global

interface OrderMapProps {
    orders: Order[];
    coordinates: Record<string, { lat: number, lng: number }>;
    theme: 'dark' | 'light';
}

const OrderMap: React.FC<OrderMapProps> = ({ orders, coordinates, theme }) => {
    const mapContainerRef = useRef<HTMLDivElement>(null);
    const mapInstanceRef = useRef<any>(null);
    const markersRef = useRef<any[]>([]);
    const tileLayerRef = useRef<any>(null);

    useEffect(() => {
        if (!mapContainerRef.current) return;
        
        // Initialize Map if not exists
        if (!mapInstanceRef.current && typeof L !== 'undefined') {
            mapInstanceRef.current = L.map(mapContainerRef.current).setView([30.2672, -97.7431], 10); // Default Austin
        }

        const map = mapInstanceRef.current;
        if (!map) return;

        // Update Tile Layer based on Theme
        const tileUrl = theme === 'dark' 
            ? 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png'
            : 'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png';

        if (tileLayerRef.current) {
            if (tileLayerRef.current._url !== tileUrl) {
                tileLayerRef.current.setUrl(tileUrl);
            }
        } else if (typeof L !== 'undefined') {
            tileLayerRef.current = L.tileLayer(tileUrl, {
                attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
                subdomains: 'abcd',
                maxZoom: 20
            }).addTo(map);
        }

        // Clear existing markers
        markersRef.current.forEach(m => m.remove());
        markersRef.current = [];

        // Add new markers
        const bounds = L.latLngBounds([]);
        let hasPoints = false;

        orders.forEach(o => {
            const coord = coordinates[o.id];
            if (coord) {
                const marker = L.marker([coord.lat, coord.lng])
                    .addTo(map)
                    .bindPopup(`<b>${o.address}</b><br/>${o.client}`);
                markersRef.current.push(marker);
                bounds.extend([coord.lat, coord.lng]);
                hasPoints = true;
            }
        });

        if (hasPoints) {
            map.fitBounds(bounds, { padding: [50, 50], maxZoom: 13 });
        }

    }, [orders, coordinates, theme]);

    return <div ref={mapContainerRef} style={{ width: '100%', height: '240px', borderRadius: '12px', zIndex: 1 }} />;
};

export default OrderMap;
