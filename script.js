function showSection(sectionId) {
    // Hide all sections
    const sections = document.querySelectorAll('.section');
    sections.forEach(section => section.style.display = 'none');

    // Show the selected section
    const selectedSection = document.getElementById(sectionId);
    if (selectedSection) {
        selectedSection.style.display = 'block';
    }
}

// Initialize map using Leaflet (OpenStreetMap)
function initMap() {
    // Center on Philippines
    const philippines = [12.8797, 121.7740];
    const map = L.map('map-container').setView(philippines, 6);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    }).addTo(map);

    // Define bus routes with start and end coordinates for routing
    const routes = {
        '101': { start: [14.5995, 120.9842], end: [10.3157, 123.8854], name: 'Manila to Cebu' },
        '202': { start: [7.0731, 125.6128], end: [6.9214, 122.0790], name: 'Davao to Zamboanga' },
        '303': { start: [16.4023, 120.5960], end: [14.5995, 120.9842], name: 'Baguio to Manila' },
        '404': { start: [10.3157, 123.8854], end: [7.0731, 125.6128], name: 'Cebu to Davao' },
        '505': { start: [14.5995, 120.9842], end: [16.4023, 120.5960], name: 'Manila to Baguio' },
        '606': { start: [6.9214, 122.0790], end: [14.5995, 120.9842], name: 'Zamboanga to Manila' },
        '707': { start: [7.0731, 125.6128], end: [10.3157, 123.8854], name: 'Davao to Cebu' },
        '808': { start: [16.4023, 120.5960], end: [6.9214, 122.0790], name: 'Baguio to Zamboanga' }
    };

    // Add markers for bus stops
    L.marker([14.5995, 120.9842]).addTo(map) // Manila
        .bindPopup('Manila Bus Stop');

    L.marker([10.3157, 123.8854]).addTo(map) // Cebu
        .bindPopup('Cebu Bus Stop');

    L.marker([7.0731, 125.6128]).addTo(map) // Davao
        .bindPopup('Davao Bus Stop');

    L.marker([16.4023, 120.5960]).addTo(map) // Baguio
        .bindPopup('Baguio Bus Stop');

    L.marker([6.9214, 122.0790]).addTo(map) // Zamboanga
        .bindPopup('Zamboanga Bus Stop');

    // Create bus icons
    const busIcon = L.icon({
        iconUrl: 'icon/bus.png',
        iconSize: [32, 32],
        iconAnchor: [16, 16],
        popupAnchor: [0, -16]
    });

    // Initialize bus markers and routing
    window.busMarkers = {};
    Object.keys(routes).forEach(busId => {
        const route = routes[busId];
        const marker = L.marker(route.start, { icon: busIcon }).addTo(map)
            .bindPopup(`Bus ${busId} - ${route.name}`);

        // Create routing control for each bus (but hide it)
        const routingControl = L.Routing.control({
            waypoints: [
                L.latLng(route.start[0], route.start[1]),
                L.latLng(route.end[0], route.end[1])
            ],
            routeWhileDragging: false,
            createMarker: function() { return null; }, // Don't create default markers
            addWaypoints: false,
            draggableWaypoints: false,
            fitSelectedRoutes: false,
            showAlternatives: false,
            lineOptions: {
                styles: [{ color: 'blue', weight: 3, opacity: 0.7 }]
            }
        }).addTo(map);

        // Hide the routing instructions panel
        routingControl.getContainer().style.display = 'none';

        window.busMarkers[busId] = {
            marker: marker,
            route: route,
            routingControl: routingControl,
            routeCoordinates: null,
            progress: 0
        };

        // Get the route coordinates when routing is calculated
        routingControl.on('routesfound', function(e) {
            const routes = e.routes;
            const coordinates = routes[0].coordinates;
            window.busMarkers[busId].routeCoordinates = coordinates;
        });
    });
}

// Splash screen logic
window.onload = function() {
    setTimeout(function() {
        const splash = document.getElementById('splash-screen');
        const mainContent = document.getElementById('main-content');

        splash.style.display = 'none';
        mainContent.style.display = 'block';

        // Initialize map after splash
        initMap();
    }, 3000); // 3 seconds delay
};

// Show map by default
showSection('map');

// Function to update bus speeds randomly
function updateBusSpeeds() {
    const busIds = ['101', '202', '303', '404', '505', '606', '707', '808'];
    busIds.forEach(id => {
        const speedElement = document.getElementById(`speed-${id}`);
        if (speedElement) {
            // Generate random speed between 50 and 100 km/h
            const newSpeed = Math.floor(Math.random() * 51) + 50;
            speedElement.textContent = newSpeed;
        }
    });
}

// Function to move buses along actual road routes
function moveBuses() {
    Object.keys(window.busMarkers).forEach(busId => {
        const busData = window.busMarkers[busId];
        const { marker, routeCoordinates, progress } = busData;

        // Only move if route coordinates are available
        if (!routeCoordinates || routeCoordinates.length === 0) return;

        // Increase progress (simulate movement)
        busData.progress += 0.0005; // Adjust speed of movement here for more realistic slower speed

        if (busData.progress >= 1) {
            busData.progress = 0; // Reset to start when reaching end
        }

        // Calculate current position along the route
        const totalPoints = routeCoordinates.length;
        const currentIndex = Math.floor(busData.progress * (totalPoints - 1));
        const nextIndex = Math.min(currentIndex + 1, totalPoints - 1);

        const currentPoint = routeCoordinates[currentIndex];
        const nextPoint = routeCoordinates[nextIndex];

        // Interpolate between current and next point
        const segmentProgress = (busData.progress * (totalPoints - 1)) - currentIndex;
        const lat = currentPoint.lat + (nextPoint.lat - currentPoint.lat) * segmentProgress;
        const lng = currentPoint.lng + (nextPoint.lng - currentPoint.lng) * segmentProgress;

        // Update marker position
        marker.setLatLng([lat, lng]);
    });
}

// Update speeds every 5 seconds
setInterval(updateBusSpeeds, 5000);

// Move buses every 100ms for smooth animation
setInterval(moveBuses, 100);
