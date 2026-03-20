import "leaflet/dist/leaflet.css";
import L from "leaflet";

export function initMap() {
  const key = import.meta.env.VITE_MAP_KEY;
  const bounds = [
    [-16.05, -48.25],
    [-15.45, -47.30]
  ];

  const map = L.map('map', {
    minZoom: 11,
    maxBounds: bounds,
    maxBoundsViscosity: 1.0,
    zoomAnimation: false,
  }).setView([-15.78, -47.93], 11);

  L.tileLayer(`https://api.maptiler.com/maps/streets/{z}/{x}/{y}.png?key=${key}`, {
    tileSize: 512,
    zoomOffset: -1,
    attribution:
      '<a href="https://www.maptiler.com/copyright/" target="_blank">&copy; MapTiler</a> ' +
      '<a href="https://www.openstreetmap.org/copyright">&copy; OpenStreetMap contributors</a>'
  }).addTo(map);

  return map;
}