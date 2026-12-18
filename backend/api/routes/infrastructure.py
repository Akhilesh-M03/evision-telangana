from fastapi import APIRouter, status

router = APIRouter(
    prefix="/infrastructure",
    tags=["Infrastructure"],
)

DISTRICT_DATA = {
    "Hyderabad": {
        "name": "Hyderabad",
        "coordinates": [17.3606, 78.4741],
        "priorityScore": 9.6,
        "evCount": 24500,
        "demand2026": 42,
        "demand2028": 82,
        "demand2030": 120,
        "recs": [
            { "type": "DC Ultra-Fast (150kW)", "count": 45, "area": "IT Corridors, Malls" },
            { "type": "DC Fast (50kW)", "count": 105, "area": "Metro Stations, Commercial Hubs" },
            { "type": "AC Type 2 (22kW)", "count": 300, "area": "Residential Societies, Office Parks" }
        ],
        "details": "Critical priority due to high density of electric two-wheelers and passenger vehicles. Focus placement near high-traffic IT parks (Gachibowli, Hitec City) and major commercial centers.",
        "feasibility": "94%",
        "priorityLevel": "critical"
    },
    "Rangareddy": {
        "name": "Rangareddy",
        "coordinates": [17.1334, 78.3971],
        "priorityScore": 9.1,
        "evCount": 18200,
        "demand2026": 36,
        "demand2028": 68,
        "demand2030": 95,
        "recs": [
            { "type": "DC Ultra-Fast (150kW)", "count": 30, "area": "Outer Ring Road (ORR) Plazas" },
            { "type": "DC Fast (50kW)", "count": 80, "area": "Transit Hubs, Highway Nodes" },
            { "type": "AC Type 2 (22kW)", "count": 220, "area": "Tech Parks, Gated Communities" }
        ],
        "details": "Very high priority. High demand growth along transit corridors and peripheral highways. Highly suitable for solar-powered highway charging stations.",
        "feasibility": "89%",
        "priorityLevel": "critical"
    },
    "Medchal-Malkajgiri": {
        "name": "Medchal-Malkajgiri",
        "coordinates": [17.6340, 78.4843],
        "priorityScore": 8.8,
        "evCount": 12800,
        "demand2026": 25,
        "demand2028": 50,
        "demand2030": 75,
        "recs": [
            { "type": "DC Ultra-Fast (150kW)", "count": 20, "area": "Industrial Clusters, Highway Exits" },
            { "type": "DC Fast (50kW)", "count": 60, "area": "Suburban Centers, Junctions" },
            { "type": "AC Type 2 (22kW)", "count": 150, "area": "Public Parking Lots, Shopping Complexes" }
        ],
        "details": "High priority. Strong demand from industrial zones and residential commuters travelling into Hyderabad. Focus on heavy vehicle/delivery EV chargers.",
        "feasibility": "86%",
        "priorityLevel": "critical"
    },
    "Sangareddy": {
        "name": "Sangareddy",
        "coordinates": [17.8684, 77.8227],
        "priorityScore": 8.3,
        "evCount": 9200,
        "demand2026": 24,
        "demand2028": 45,
        "demand2030": 68,
        "recs": [
            { "type": "DC Ultra-Fast (150kW)", "count": 15, "area": "NH-65 Highway Junctions" },
            { "type": "DC Fast (50kW)", "count": 45, "area": "Sangareddy City Hub, Bus Stand" },
            { "type": "AC Type 2 (22kW)", "count": 110, "area": "IIT Kandi, Residential Sectors" }
        ],
        "details": "High priority. Rapid growth along the industrial corridor and close connection to Hyderabad Outer Ring Road.",
        "feasibility": "83%",
        "priorityLevel": "high"
    },
    "Siddipet": {
        "name": "Siddipet",
        "coordinates": [18.0056, 78.8961],
        "priorityScore": 8.0,
        "evCount": 7800,
        "demand2026": 22,
        "demand2028": 42,
        "demand2030": 63,
        "recs": [
            { "type": "DC Fast (50kW)", "count": 35, "area": "Siddipet Bypass Road, Market Yard" },
            { "type": "AC Type 2 (22kW)", "count": 90, "area": "Public Offices, Residential Colonies" }
        ],
        "details": "High priority. Developing administrative and urban center showing high EV registration trends.",
        "feasibility": "82%",
        "priorityLevel": "high"
    },
    "Medak": {
        "name": "Medak",
        "coordinates": [17.9375, 88.2117],
        "priorityScore": 7.9,
        "evCount": 7100,
        "demand2026": 21,
        "demand2028": 39,
        "demand2030": 58,
        "recs": [
            { "type": "DC Fast (50kW)", "count": 30, "area": "Medak Cathedral Zone, Main Bus Station" },
            { "type": "AC Type 2 (22kW)", "count": 80, "area": "Town Hubs, Tourist Spots" }
        ],
        "details": "High priority. Steady growth driven by light industrial activities and regional transit infrastructure.",
        "feasibility": "81%",
        "priorityLevel": "high"
    },
    "Warangal Urban": {
        "name": "Warangal Urban",
        "coordinates": [18.0327, 79.4284],
        "priorityScore": 7.7,
        "evCount": 11500,
        "demand2026": 24,
        "demand2028": 45,
        "demand2030": 67,
        "recs": [
            { "type": "DC Fast (50kW)", "count": 45, "area": "Hanumakonda, Kazipet Junction" },
            { "type": "AC Type 2 (22kW)", "count": 120, "area": "NIT Campus, Commercial Complexes" }
        ],
        "details": "High priority. The second-largest urban cluster in Telangana. Grid capacity is strong and ready for fast charging infrastructure.",
        "feasibility": "85%",
        "priorityLevel": "high"
    },
    "Nizamabad": {
        "name": "Nizamabad",
        "coordinates": [18.6732, 78.0978],
        "priorityScore": 7.6,
        "evCount": 8900,
        "demand2026": 18,
        "demand2028": 36,
        "demand2030": 54,
        "recs": [
            { "type": "DC Fast (50kW)", "count": 32, "area": "NH-44 Corridor, City Bypass" },
            { "type": "AC Type 2 (22kW)", "count": 28, "area": "Distributor Points, Main Market" }
        ],
        "details": "High priority agricultural and trading hub. Potential for cargo EV fleet charging along NH-44.",
        "feasibility": "80%",
        "priorityLevel": "high"
    },
    "Nalgonda": {
        "name": "Nalgonda",
        "coordinates": [17.0504, 79.2669],
        "priorityScore": 7.4,
        "evCount": 9800,
        "demand2026": 20,
        "demand2028": 38,
        "demand2030": 59,
        "recs": [
            { "type": "DC Fast (50kW)", "count": 38, "area": "Hyderabad-Vijayawada Highway (NH-65)" },
            { "type": "AC Type 2 (22kW)", "count": 100, "area": "Local Bus Stands, Public Offices" }
        ],
        "details": "High priority. Heavily reliant on highway transit corridor demand. Highly strategic for fast chargers on NH-65.",
        "feasibility": "79%",
        "priorityLevel": "high"
    },
    "Kamareddy": {
        "name": "Kamareddy",
        "coordinates": [18.3166, 78.0539],
        "priorityScore": 7.3,
        "evCount": 6200,
        "demand2026": 16,
        "demand2028": 32,
        "demand2030": 48,
        "recs": [
            { "type": "DC Fast (50kW)", "count": 22, "area": "Kamareddy Highway Junction" },
            { "type": "AC Type 2 (22kW)", "count": 70, "area": "Town Commercial Centers" }
        ],
        "details": "High priority. Steady local growth along the northern NH-44 highway route.",
        "feasibility": "78%",
        "priorityLevel": "high"
    },
    "Yadadri Bhuvanagiri": {
        "name": "Yadadri Bhuvanagiri",
        "coordinates": [17.5173, 78.8863],
        "priorityScore": 6.9,
        "evCount": 6500,
        "demand2026": 15,
        "demand2028": 28,
        "demand2030": 44,
        "recs": [
            { "type": "DC Fast (50kW)", "count": 20, "area": "Yadadri Temple Parking, NH-163" },
            { "type": "AC Type 2 (22kW)", "count": 65, "area": "Tourist Rest Stops, Town Center" }
        ],
        "details": "Medium priority. High pilgrim transit traffic makes it a prime candidate for public charging hubs.",
        "feasibility": "77%",
        "priorityLevel": "medium"
    },
    "Vikarabad": {
        "name": "Vikarabad",
        "coordinates": [17.2703, 77.7453],
        "priorityScore": 6.7,
        "evCount": 4800,
        "demand2026": 12,
        "demand2028": 24,
        "demand2030": 36,
        "recs": [
            { "type": "DC Fast (50kW)", "count": 14, "area": "Vikarabad Station Road, Ananthagiri Hills" },
            { "type": "AC Type 2 (22kW)", "count": 50, "area": "Resorts Area, District Collectorate" }
        ],
        "details": "Medium priority. Popular tourist getaway from Hyderabad with a growing requirement for weekend destination charging.",
        "feasibility": "76%",
        "priorityLevel": "medium"
    },
    "Warangal Rural": {
        "name": "Warangal Rural",
        "coordinates": [17.9821, 79.5971],
        "priorityScore": 6.6,
        "evCount": 5200,
        "demand2026": 13,
        "demand2028": 25,
        "demand2030": 38,
        "recs": [
            { "type": "DC Fast (50kW)", "count": 15, "area": "National Highway Bypass Nodes" },
            { "type": "AC Type 2 (22kW)", "count": 55, "area": "Rural Markets, Sub-station Hubs" }
        ],
        "details": "Medium priority. Surrounding agricultural logistics hubs require fast charging deployment for light trucks.",
        "feasibility": "74%",
        "priorityLevel": "medium"
    },
    "Suryapet": {
        "name": "Suryapet",
        "coordinates": [17.0800, 79.7925],
        "priorityScore": 6.5,
        "evCount": 6800,
        "demand2026": 14,
        "demand2028": 27,
        "demand2030": 41,
        "recs": [
            { "type": "DC Fast (50kW)", "count": 18, "area": "NH-65 Highway Food Courts" },
            { "type": "AC Type 2 (22kW)", "count": 60, "area": "Suryapet City Center" }
        ],
        "details": "Medium priority. Highly strategic stopover midway between Hyderabad and Vijayawada on NH-65.",
        "feasibility": "75%",
        "priorityLevel": "medium"
    },
    "Nagarkurnool": {
        "name": "Nagarkurnool",
        "coordinates": [16.4158, 78.6830],
        "priorityScore": 6.4,
        "evCount": 4200,
        "demand2026": 10,
        "demand2028": 20,
        "demand2030": 30,
        "recs": [
            { "type": "DC Fast (50kW)", "count": 12, "area": "Srisailam Highway Route, Town Bus Stand" },
            { "type": "AC Type 2 (22kW)", "count": 45, "area": "District Offices, Local Markets" }
        ],
        "details": "Medium priority. Significant transit traffic along the forest/temple tourism routes.",
        "feasibility": "73%",
        "priorityLevel": "medium"
    },
    "Jangaon": {
        "name": "Jangaon",
        "coordinates": [17.7466, 79.2407],
        "priorityScore": 6.3,
        "evCount": 3800,
        "demand2026": 9,
        "demand2028": 18,
        "demand2030": 28,
        "recs": [
            { "type": "DC Fast (50kW)", "count": 10, "area": "Jangaon Bypass, Station Road" },
            { "type": "AC Type 2 (22kW)", "count": 40, "area": "Town Sub-station, Offices" }
        ],
        "details": "Medium priority. Rapid transit connection node between Hyderabad and Warangal.",
        "feasibility": "72%",
        "priorityLevel": "medium"
    },
    "Khammam": {
        "name": "Khammam",
        "coordinates": [17.2465, 80.1500],
        "priorityScore": 6.2,
        "evCount": 8200,
        "demand2026": 16,
        "demand2028": 30,
        "demand2030": 46,
        "recs": [
            { "type": "DC Fast (50kW)", "count": 20, "area": "Town Entrance, Main Market" },
            { "type": "AC Type 2 (22kW)", "count": 70, "area": "District Hospital, Shopping Streets" }
        ],
        "details": "Medium priority. Large urban and trading municipality with steady EV fleet expansion.",
        "feasibility": "77%",
        "priorityLevel": "medium"
    },
    "Mahbubnagar": {
        "name": "Mahbubnagar",
        "coordinates": [16.7435, 77.9923],
        "priorityScore": 6.1,
        "evCount": 7900,
        "demand2026": 15,
        "demand2028": 29,
        "demand2030": 43,
        "recs": [
            { "type": "DC Fast (50kW)", "count": 18, "area": "Mahbubnagar Bypass, Railway Station" },
            { "type": "AC Type 2 (22kW)", "count": 65, "area": "Industrial Area, Town Centers" }
        ],
        "details": "Medium priority. Expanding commercial center linking southern districts to Hyderabad.",
        "feasibility": "76%",
        "priorityLevel": "medium"
    },
    "Peddapalli": {
        "name": "Peddapalli",
        "coordinates": [18.6207, 79.4950],
        "priorityScore": 6.0,
        "evCount": 5100,
        "demand2026": 11,
        "demand2028": 21,
        "demand2030": 32,
        "recs": [
            { "type": "DC Fast (50kW)", "count": 12, "area": "NTPC Ramagundam Sector, Town Markets" },
            { "type": "AC Type 2 (22kW)", "count": 48, "area": "Residential Colonies, Office Parks" }
        ],
        "details": "Medium priority industrial zone. High capacity grid infrastructure is already present.",
        "feasibility": "75%",
        "priorityLevel": "medium"
    },
    "Wanaparthy": {
        "name": "Wanaparthy",
        "coordinates": [16.2853, 77.9864],
        "priorityScore": 5.8,
        "evCount": 3200,
        "demand2026": 8,
        "demand2028": 15,
        "demand2030": 23,
        "recs": [
            { "type": "DC Fast (50kW)", "count": 8, "area": "Wanaparthy Bypass, Collectorate" },
            { "type": "AC Type 2 (22kW)", "count": 35, "area": "Government College Campus" }
        ],
        "details": "Medium priority. Steady suburban demand with focus on agricultural logistics transport.",
        "feasibility": "71%",
        "priorityLevel": "medium"
    },
    "Rajanna Sircilla": {
        "name": "Rajanna Sircilla",
        "coordinates": [18.3898, 78.8086],
        "priorityScore": 5.7,
        "evCount": 3900,
        "demand2026": 9,
        "demand2028": 16,
        "demand2030": 25,
        "recs": [
            { "type": "DC Fast (50kW)", "count": 9, "area": "Textile Cluster, Sircilla Bus Stand" },
            { "type": "AC Type 2 (22kW)", "count": 40, "area": "Industrial Sheds, Town Parkings" }
        ],
        "details": "Medium priority. High concentrations of textile industries. Focus on commercial three-wheeler charging.",
        "feasibility": "72%",
        "priorityLevel": "medium"
    },
    "Karimnagar": {
        "name": "Karimnagar",
        "coordinates": [18.4348, 79.1328],
        "priorityScore": 5.5,
        "evCount": 6500,
        "demand2026": 12,
        "demand2028": 24,
        "demand2030": 36,
        "recs": [
            { "type": "DC Fast (50kW)", "count": 15, "area": "Karimnagar Bus Station, Bypass Road" },
            { "type": "AC Type 2 (22kW)", "count": 50, "area": "Residential Layouts, Municipal Parkings" }
        ],
        "details": "Medium priority. Strong agricultural trade hub. Focus on connecting highways to Hyderabad.",
        "feasibility": "74%",
        "priorityLevel": "medium"
    },
    "Mahabubabad": {
        "name": "Mahabubabad",
        "coordinates": [17.7139, 80.0413],
        "priorityScore": 5.1,
        "evCount": 2900,
        "demand2026": 6,
        "demand2028": 12,
        "demand2030": 19,
        "recs": [
            { "type": "DC Fast (50kW)", "count": 7, "area": "Mahabubabad Station Area" },
            { "type": "AC Type 2 (22kW)", "count": 30, "area": "Town Markets" }
        ],
        "details": "Low-medium priority. Focus on public transit electrification (e-autos and e-rickshaws).",
        "feasibility": "68%",
        "priorityLevel": "low"
    },
    "Jagtial": {
        "name": "Jagtial",
        "coordinates": [18.8214, 78.9151],
        "priorityScore": 4.9,
        "evCount": 3100,
        "demand2026": 7,
        "demand2028": 13,
        "demand2030": 20,
        "recs": [
            { "type": "DC Fast (50kW)", "count": 8, "area": "Jagtial Bus Station, Bypass Road" },
            { "type": "AC Type 2 (22kW)", "count": 32, "area": "Municipal Parking, Town Hub" }
        ],
        "details": "Low priority. Moderate demand. Primary focus on two-wheeler and public transit hubs.",
        "feasibility": "67%",
        "priorityLevel": "low"
    },
    "Bhadradri KG": {
        "name": "Bhadradri KG",
        "coordinates": [17.5513, 80.6145],
        "priorityScore": 4.8,
        "evCount": 3800,
        "demand2026": 8,
        "demand2028": 15,
        "demand2030": 23,
        "recs": [
            { "type": "DC Fast (50kW)", "count": 10, "area": "Kothagudem Town Entrance, Bhadrachalam Temple Route" },
            { "type": "AC Type 2 (22kW)", "count": 35, "area": "Colliery Colonies, Hospital Road" }
        ],
        "details": "Low priority. Industrial mining zones showing steady freight fleet requirements.",
        "feasibility": "68%",
        "priorityLevel": "low"
    },
    "Mulugu": {
        "name": "Mulugu",
        "coordinates": [18.3145, 80.3459],
        "priorityScore": 4.7,
        "evCount": 1800,
        "demand2026": 4,
        "demand2028": 8,
        "demand2030": 13,
        "recs": [
            { "type": "DC Fast (50kW)", "count": 5, "area": "Ramappa Temple Tourism Stop" },
            { "type": "AC Type 2 (22kW)", "count": 20, "area": "Forest Gateways, Local Bazaar" }
        ],
        "details": "Low priority. Eco-tourism district with seasonal demand peaks around cultural heritage sites.",
        "feasibility": "65%",
        "priorityLevel": "low"
    },
    "Mancherial": {
        "name": "Mancherial",
        "coordinates": [18.9813, 79.5198],
        "priorityScore": 4.6,
        "evCount": 2800,
        "demand2026": 6,
        "demand2028": 11,
        "demand2030": 18,
        "recs": [
            { "type": "DC Fast (50kW)", "count": 8, "area": "Railway Station Plaza, Coalfields Bypass" },
            { "type": "AC Type 2 (22kW)", "count": 28, "area": "Local Market Square" }
        ],
        "details": "Low priority. Mining belt with primary demand originating from utility cargo transport.",
        "feasibility": "66%",
        "priorityLevel": "low"
    },
    "Jogulamba Gadwal": {
        "name": "Jogulamba Gadwal",
        "coordinates": [16.2347, 77.7946],
        "priorityScore": 4.5,
        "evCount": 2200,
        "demand2026": 5,
        "demand2028": 10,
        "demand2030": 15,
        "recs": [
            { "type": "DC Fast (50kW)", "count": 6, "area": "NH-44 Highway Interchange, Temple Gate" },
            { "type": "AC Type 2 (22kW)", "count": 22, "area": "Town Center Markets" }
        ],
        "details": "Low priority. Southern border transition point on NH-44 with strategic transient demand.",
        "feasibility": "64%",
        "priorityLevel": "low"
    },
    "Jayashankar": {
        "name": "Jayashankar",
        "coordinates": [18.4381, 79.8685],
        "priorityScore": 4.4,
        "evCount": 1900,
        "demand2026": 4,
        "demand2028": 8,
        "demand2030": 13,
        "recs": [
            { "type": "DC Fast (50kW)", "count": 5, "area": "Bhupalpally Mining Area" },
            { "type": "AC Type 2 (22kW)", "count": 20, "area": "Forest Rest Houses, Local Markets" }
        ],
        "details": "Low priority. Rural district with limited grid capacity. Recommend lightweight AC charging stations.",
        "feasibility": "62%",
        "priorityLevel": "low"
    },
    "Nirmal": {
        "name": "Nirmal",
        "coordinates": [19.0915, 78.3966],
        "priorityScore": 4.3,
        "evCount": 2100,
        "demand2026": 5,
        "demand2028": 9,
        "demand2030": 14,
        "recs": [
            { "type": "DC Fast (50kW)", "count": 6, "area": "Nirmal Toy Cluster, NH-44 Route" },
            { "type": "AC Type 2 (22kW)", "count": 24, "area": "Artisans Colony, Local Hub" }
        ],
        "details": "Low priority. Cultural handicraft town. Initial infrastructure deployment along NH-44 bypass is recommended.",
        "feasibility": "63%",
        "priorityLevel": "low"
    },
    "Narayanpet": {
        "name": "Narayanpet",
        "coordinates": [16.7006, 77.6165],
        "priorityScore": 4.2,
        "evCount": 1700,
        "demand2026": 4,
        "demand2028": 8,
        "demand2030": 12,
        "recs": [
            { "type": "DC Fast (50kW)", "count": 5, "area": "Narayanpet Handloom Cluster" },
            { "type": "AC Type 2 (22kW)", "count": 18, "area": "Town Bus Stand Parking" }
        ],
        "details": "Low priority. Border trade hub with initial requirements centered on local commercial transport.",
        "feasibility": "61%",
        "priorityLevel": "low"
    },
    "Komaram Bheem": {
        "name": "Komaram Bheem",
        "coordinates": [19.3593, 79.2960],
        "priorityScore": 4.0,
        "evCount": 1400,
        "demand2026": 3,
        "demand2028": 6,
        "demand2030": 9,
        "recs": [
            { "type": "DC Fast (50kW)", "count": 4, "area": "Asifabad Main Road" },
            { "type": "AC Type 2 (22kW)", "count": 15, "area": "Local Municipal Offices" }
        ],
        "details": "Low priority. Remote forest district. Primary focus on charging stations at government administration offices.",
        "feasibility": "58%",
        "priorityLevel": "low"
    },
    "Adilabad": {
        "name": "Adilabad",
        "coordinates": [19.6759, 78.5340],
        "priorityScore": 3.8,
        "evCount": 1600,
        "demand2026": 4,
        "demand2028": 7,
        "demand2030": 11,
        "recs": [
            { "type": "DC Fast (50kW)", "count": 5, "area": "Adilabad Town Entrance, Collectorate" },
            { "type": "AC Type 2 (22kW)", "count": 18, "area": "Local Cotton Market Yard" }
        ],
        "details": "Low priority northern border district. Focus on connecting roads to Maharashtra and public hubs.",
        "feasibility": "55%",
        "priorityLevel": "low"
    }
}

DEMAND_DATA = [
    { "month": "Jan", "actual": 0.82, "forecast": 0.85 },
    { "month": "Feb", "actual": 0.88, "forecast": 0.91 },
    { "month": "Mar", "actual": 0.94, "forecast": 0.96 },
    { "month": "Apr", "actual": 1.02, "forecast": 1.05 },
    { "month": "May", "actual": 1.08, "forecast": 1.12 },
    { "month": "Jun", "actual": 1.18, "forecast": 1.20 },
    { "month": "Jul", "actual": None, "forecast": 1.24 },
    { "month": "Aug", "actual": None, "forecast": 1.31 },
    { "month": "Sep", "actual": None, "forecast": 1.38 }
]


@router.get(
    "/districts/metrics",
    summary="Get district metrics",
    status_code=status.HTTP_200_OK,
)
def get_district_metrics():
    return DISTRICT_DATA


@router.get(
    "/demand/trends",
    summary="Get demand trends",
    status_code=status.HTTP_200_OK,
)
def get_demand_trends():
    return DEMAND_DATA
