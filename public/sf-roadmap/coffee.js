// Coffee spots near the offices. p = map position: x=(lon+122.52)*7905, y=(37.815-lat)*10000, so 1 unit is about 11.1 m.
const COFFEE=[
 {n:'Blue Bottle, South Park',a:'2 South Park St',h:'South Park',w:'On the park at the center of the old startup neighborhood.',p:[1003,325.1]},
 {n:'Andytown, Salesforce Park',a:'181 Fremont St, rooftop level',h:'SoMa',w:'Up on the rooftop park. Good for coffee chats and laptop work.',p:[983.8,253.7]},
 {n:'Equator Coffees',a:'222 2nd St',h:'SoMa',w:'In the lobby of the LinkedIn building, with room for a proper meeting.',x:'Equator lists hours of Tue to Fri, 8 AM to 3:30 PM.',p:[962.3,285.3]},
 {n:'Sightglass Coffee',a:'270 7th St',h:'SoMa',w:'Large industrial roastery, popular with creatives and remote workers.',p:[881.9,379.7]},
 {n:'Cento Coffee',a:'140 Sutter St',h:'Financial District',w:'Inside the Center for Architecture + Design, with one big shared table.',p:[925.8,249.5]},
 {n:'Coffee Bar',a:'101 Montgomery St',h:'Financial District',w:'On Montgomery Street, among the downtown offices.',p:[929.2,244.8]},
 {n:'Coffee Bodega',a:'50 Fremont St',h:'Financial District',w:'Weekday coffee by the Fremont Street towers.',p:[968.5,244.2]},
 {n:'The Wild Fox',a:'123 Battery St',h:'Financial District',w:'Japanese-inspired matcha and espresso, mostly takeout.',p:[948.4,222.9]},
 {n:'Philz Coffee',a:'1 Front St',h:'Financial District',w:'Pour-over coffee near Market Street.',p:[955.2,233.5]},
 {n:'Andytown, Jackson Square',a:'747 Front St',h:'Jackson Square',w:'Andytown’s downtown kiosk.',x:'Andytown lists hours of weekdays, 7 AM to 4 PM.',p:[949.5,167.7]},
 {n:'Réveille Coffee',a:'200 Columbus Ave',h:'North Beach',w:'Corner café where North Beach meets downtown.',p:[904.8,177.5]}
].map(c=>({...c,s:'cafe'}));
