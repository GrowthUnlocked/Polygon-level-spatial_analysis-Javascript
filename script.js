// Initialize map
var map = L.map('map').setView([16.74, 75.319], 13.48); // Bengaluru coords

// Google Maps Satellite basemap
var googleSat = 
                L.tileLayer(
                  'http://{s}.google.com/vt/lyrs=s&x={x}&y={y}&z={z}', 
                  { subdomains:['mt0','mt1','mt2','mt3'], opacity: 1, attribution: 'Map data © Google' }
                ).addTo(map);
const badIntersectionRecords = [];   // will store parcels failing checks

const lulcColor = {
  "ALAP": "#ffff99",
  "ALCL": "#ffe066",
  "ALFL": "#ffe6a7",
  "BURU": "#e31717ff",
  "BUTR": "#d9b38c",
  "FRFP": "#2b7a0b",
  "FRFR": "#196f31",
  "OTMQ": "#c2c2c2",
  "WBCD": "#1e4b8b",
  "WBLP": "#4da6ff",
  "WBRS": "#6eaedb",
  "WBRT": "#9ed7f4",
  "WISL": "#3ea4a7"
};

// Helper function — in your L.geoJSON style callback:
function getlulcColor(code) {
  return lulcColor[code] || "#ffffff";  // fallback white/transparent
}
const slopeColor = {
  "0 - 2 %": "#05a215ff",
  "2 - 5 %": "#f2f06eff",
  "5 - 10 %": "#fbf70bff",
  "10 - 20 %": "#f3b408ff",
  "> 20 %": "#ed0505ff"
};

// Helper function — in your L.geoJSON style callback:
function getslopeColor(code) {
  return slopeColor[code] || "#ffffff";  // fallback white/transparent
}

const soilColor = {
  "Clay": "#8c6d5a",
  "Clay loam": "#b48a78",
  "Sandy loam": "#e2c29f",
  "Sandy clay": "#c69c7b",
  "Sandy clay loam": "#d7b594",
  "Sandy loam": "#f0d8b8"
};

// Helper
function getSoilColor(code) {
  return soilColor[code] || "#ffffff";  // fallback
}

const geomorphologyColor = {
  "Plateau highly dissected": "#8B4513",
  "Plateau moderately dissected": "#A0522D",
  "Plateau slightely dissected": "#CD853F",
  "Plateau undissected": "#DEB887",
  "Plateau weathered": "#C6723B",
  "Valley Fill/ filled-in valley": "#E6B800",
  "Water Body Mask(**)": "#4A90E2"
};

function getGeomorphColor(code) {
  return geomorphologyColor[code] || "#ffffff";
}

const lithologyColor = {
  "FLOWS SPARSELY TO MODERATELY PORPHYRITIC WITH COMP": "#c27ba0",
  "FLOWS SPARSELY TO MODERATELY PORPHYRITIC": "#d9a6c3",
  "LATERITE": "#d96b27"
};

function getGeologyColor(code) {
  return lithologyColor[code] || "#ffffff";
}

const aquiferThicknessColor = {
  "2 - 17 m": "#a7e9e1",
  "17 - 22 m": "#74c7c0",
  "22 - 27 m": "#4fa3b5",
  "27 - 34 m": "#2a7fa1",
  "34 - 48 m": "#0b5788"
};

function getAquiferColor(range) {
  return aquiferThicknessColor[range] || "#ffffff";
}

const microWS_AreaColor = {
  "496.951": "#cfeff7",
  "689.266": "#9dd8f2",
  "736.704": "#6bbfea",
  "837.714": "#3fa3df",
  "876.754": "#1e86cc",
  "992.365": "#0c5fa5"
};

function getMicroWSColor(area) {
  return microWS_AreaColor[area] || "#ffffff";
}


// --- 1. Load the Stream Data Dynamically ---

fetch('./Drainage.geojson')
    .then(response => {
        // Check for common errors (like file not found)
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        return response.json();
    })
    .then(data => {
        // This is where we call the main function to process the data
        loadDrainageLayer(data); 
    })
    .catch(error => {
        console.error('Whoops, couldn\'t load the stream data!', error);
    });

// --- 2. Define the Function to Process the Data ---
let Drainage;
function loadDrainageLayer(DrainageData) {
    // We put the Leaflet logic inside a function to ensure the data is fully loaded
    
    Drainage = L.geoJSON(DrainageData, {
        // A. Set the Default Style for the Stream Lines
        style: {
            color: "blue", // Nice stream blue
            weight: 2,
            opacity: 0.9,
            lineCap: 'round'
        },
        
        // B. Add the Interactivity (The Pop-ups!)
        onEachFeature: function(feature, layer) {
            
            // This is the function we define next (Step 2)
            createStreamPopup(feature, layer); 
        }

    }) // Add the entire layer to the map
    
    // You can also use map.fitBounds() here if you load all layers to auto-zoom.
}


function createStreamPopup(feature, layer) {
    const props = feature.properties;

    // Safety check: Make sure the feature has properties (attributes)
    if (props) {
        
        // --- Pop-up HTML Content ---
        const popupContent = `
            <div class="font-sans text-sm">
                <h4 class="font-bold text-lg mb-1 text-teal-700">${props.Name || 'Unnamed Stream Segment'}</h4>
                <hr class="mb-1">
                <ul class="list-none p-0 m-0">                    
                    <li><strong> Category:</strong> ${props.Category || 'N/A'}</li>                    
                </ul>
            </div>
        `;
        
        // Use bindTooltip for a clean, hover-based interaction
        layer.bindTooltip(popupContent, {
            permanent: false, // Only show on hover
            direction: 'right', 
            sticky: true, // Follows the mouse a bit
            className: 'stream-tooltip-style' // You can customize this in CSS
        });
    }
}

  

// --- 2. Load the Waterbody Data Dynamically ---

fetch('./Waterbodies_artal.geojson')
    .then(response => {
        // Check for common errors (like file not found)
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        return response.json();
    })
    .then(data => {
        // This is where we call the main function to process the data
        loadwaterbodyLayer(data); 
    })
    .catch(error => {
        console.error('Whoops, couldn\'t load the stream data!', error);
    });


let Waterbodies;
function loadwaterbodyLayer(waterbodyData) {
  // Filter features with Remarks containing "Tank" or "Stream"
  const filteredFeatures = waterbodyData.features.filter(feature => {
    const remarks = feature.properties?.Remarks;
    return remarks && (remarks.includes("Tank") || remarks.includes("Stream"));
  });

  // Create a new GeoJSON object with only the filtered features
  const filteredGeoJSON = {
    type: "FeatureCollection",
    features: filteredFeatures
  };

  // Add to map
  Waterbodies = L.geoJSON(filteredGeoJSON, {
    style: {
      color: "black",
      weight: 0.2,
      opacity: 0.9,
      fillColor: "blue",
      fillOpacity: "0.9",
      lineCap: 'round'
    },
    onEachFeature: function(feature, layer) {
      // Simple popup showing watershed name
            layer.bindPopup(
                "<b>Description:</b> " + feature.properties.Remarks              
            );      
    }
  });
}

// --- 3. Load the SWS Data Dynamically ---

fetch('./SWS_gcs.geojson')
    .then(response => {
        // Check for common errors (like file not found)
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        return response.json();
    })
    .then(data => {
        // This is where we call the main function to process the data
        loadSWSLayer(data); 
    })
    .catch(error => {
        console.error('Whoops, couldn\'t load the SWS data!', error);
    });

let SWS;
function loadSWSLayer(SWSData) {
    SWS = L.geoJSON(SWSData, {
        style: {
                color: 'black',                // outline stroke color
                weight: 2,
                opacity: 0.2,
                fillColor: "#ffffff", // fill color based on property
                fillOpacity: 0.5            
            },
           })
}


// --- 4. Load the MWS Data Dynamically ---

fetch('./MWS.geojson')
    .then(response => {
        // Check for common errors (like file not found)
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        return response.json();
    })
    .then(data => {
        // This is where we call the main function to process the data
        loadMWSLayer(data); 
    })
    .catch(error => {
        console.error('Whoops, couldn\'t load the MWS data!', error);
    });

let Microwatersheds;
function loadMWSLayer(MWSData) {
    Microwatersheds = L.geoJSON(MWSData, {
        style: function(_feature) {
            // Generate a random color for each feature
            const value = _feature.properties.AREA_Ha; // property to group by
            return {
                color: 'black',                // outline stroke color
                weight: 2,
                opacity: 0.2,
                fillColor: getMicroWSColor(value), // fill color based on property
                fillOpacity: 0.5           
            };
        },
        onEachFeature: function(feature, layer) {
            // Simple popup showing watershed name
            layer.bindPopup(
                "<b>Microwatershed:</b> " + feature.properties.MICROWSHED +
                "<br><b>Area (Ha):</b> " + feature.properties.AREA_Ha
            );
        }
    })
}

// ---5. Load ALL AET layers (2014–2021) dynamically ---

const AET_layers = {};   // Store layers by year

const aetYears = [
  "AET_2014", "AET_2015", "AET_2016", "AET_2017",
  "AET_2018", "AET_2019", "AET_2020", "AET_2021"
];

aetYears.forEach(year => {
  fetch(`./${year}.geojson`)
    .then(response => {
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return response.json();
    })
    .then(data => {
      AET_layers[year] = L.geoJSON(data, {
        style: function(feature) {
          const value = feature.properties.AET; // <-- using your attribute name
          return {
            color: "black",
            weight: 2,
            opacity: 0.2,
            fillColor: getColorForValue(value),
            fillOpacity: 0.5
          };
        },
        onEachFeature: function(feature, layer) {
          const displayYear = year.replace("_", " "); // "AET 2014"
          layer.bindPopup(
            `<b>${displayYear} AET:</b> ${feature.properties.AET}`
          );
        }
      });

      console.log(`Loaded: ${year}`);
    })
    .catch(error => {
      console.error(`Whoops, couldn’t load ${year}!`, error);
    });
});


//-- 6. Load the LULC Data Dynamically ---

fetch('./LULC_singpoly.geojson')
    .then(response => {
        // Check for common errors (like file not found)
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        return response.json();
    })
    .then(data => {
        // This is where we call the main function to process the data
        loadLULCLayer(data); 
    })
    .catch(error => {
        console.error('Whoops, couldn\'t load the LULC data!', error);
    });

let LULC;
function loadLULCLayer(LULCData) {
    LULC = L.geoJSON(LULCData, {
        style: function(_feature) { 
        const code = _feature.properties.LULC_2;  // replace with your property name
        return {
          color: '#444',     // border color
          weight: 1,
          opacity: 0.6,
          fillColor: getlulcColor(code),
          fillOpacity: 0.6            
          };
        },
        onEachFeature: function(feature, layer) {
            // Simple popup showing watershed name
            layer.bindPopup(
                "<b>Category:</b> " + feature.properties.LULC_2
            );
        }
    });
}


//-- 7. Load the Geomorphology Data Dynamically ---

fetch('./Geomorphology_singpoly.geojson')
    .then(response => {
        // Check for common errors (like file not found)
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        return response.json();
    })
    .then(data => {
        // This is where we call the main function to process the data
        loadGMorphoLayer(data); 
    })
    .catch(error => {
        console.error('Whoops, couldn\'t load the Geomorphology data!', error);
    });


let GeoMorph;
function loadGMorphoLayer(GeomorphologyData) {
    GeoMorph = L.geoJSON(GeomorphologyData, {
        style: function(_feature) {
            // Generate a random color for each feature
            const value = _feature.properties.DISCR_L3; // property to group by
            return {
                color: 'black',                // outline stroke color
                weight: 2,
                opacity: 0.2,
                fillColor: getGeomorphColor(value), // fill color based on property
                fillOpacity: 0.5        
            };
        },
        onEachFeature: function(feature, layer) {
            // Simple popup showing watershed name
            layer.bindPopup(
                "<b>Geomorphology:</b> " + feature.properties.DISCR_L3
            );
        }
    });
}


//-- 8. Load the Lithology Data Dynamically ---

fetch('./Lithology.geojson')
    .then(response => {
        // Check for common errors (like file not found)
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        return response.json();
    })
    .then(data => {
        // This is where we call the main function to process the data
        loadLithoLayer(data); 
    })
    .catch(error => {
        console.error('Whoops, couldn\'t load the Lithology data!', error);
    });


let Lithology;
function loadLithoLayer(LithologyData) {
    Lithology = L.geoJSON(LithologyData, {
        style: function(_feature) {
            // Generate a random color for each feature
            const g = _feature.properties.LITH_UNIT;  // adjust to actual field name
            return {
              color: "#444",
              weight: 1,
              fillColor: getGeologyColor(g),
              fillOpacity: 0.65
        };
        },
        onEachFeature: function(feature, layer) {
            // Simple popup showing watershed name
            layer.bindPopup(
                "<b>Lithology:</b> " + feature.properties.LITH_UNIT
            );
        }
    });
}




//-- 9. Load the Soil Data Dynamically ---

fetch('./Soil_singpoly.geojson')
    .then(response => {
        // Check for common errors (like file not found)
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        return response.json();
    })
    .then(data => {
        // This is where we call the main function to process the data
        loadSoilLayer(data); 
    })
    .catch(error => {
        console.error('Whoops, couldn\'t load the Soil data!', error);
    });


let Soil;
function loadSoilLayer(SoilData) {
    Soil = L.geoJSON(SoilData, {
        style: function(_feature) {
            // Generate a random color for each feature
            const soilType = _feature.properties.Text_Leg;
            return {
              color: '#555',
              weight: 1,
              fillColor: getSoilColor(soilType),
              fillOpacity: 0.65       
            };
        },
        onEachFeature: function(feature, layer) {
            // Simple popup showing watershed name
            layer.bindPopup(
                "<b>Soil Character:</b> " + feature.properties.Text_Leg
            );
        }
    });
}




//-- 10. Load the Slope Data Dynamically ---

fetch('./Slope_D_gcs.geojson')
    .then(response => {
        // Check for common errors (like file not found)
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        return response.json();
    })
    .then(data => {
        // This is where we call the main function to process the data
        loadSlopeLayer(data); 
    })
    .catch(error => {
        console.error('Whoops, couldn\'t load the Slope data!', error);
    });



    
let Slope;
function loadSlopeLayer(SlopeData) {
    Slope = L.geoJSON(SlopeData, {
        style: function(_feature) {
            // Generate a random color for each feature
            const code = _feature.properties.Slope_perc;  // replace with your property name
            return {
              color: '#444',     // border color
              weight: 1,
              opacity: 0.6,
              fillColor: getslopeColor(code),
              fillOpacity: 0.6
        // const randomColor = '#' + Math.floor(Math.random() * 16777215).toString(16);
        //     return {
        //         color: randomColor,
        //         weight: 2,
        //         opacity: 0.9
            };
        },
        onEachFeature: function(feature, layer) {
            // Simple popup showing watershed name
            layer.bindPopup(
                "<b>Slope Weightage:</b> " + feature.properties.Slope_perc
            );
        }
    });
}




//-- 11. Load the Slope Data Dynamically ---

fetch('./Tot_aqui_singpoly.geojson')
    .then(response => {
        // Check for common errors (like file not found)
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        return response.json();
    })
    .then(data => {
        // This is where we call the main function to process the data
        loadAquiLayer(data); 
    })
    .catch(error => {
        console.error('Whoops, couldn\'t load the Total Aquifer Thickness data!', error);
    });


let Tot_aqui;

// Simple color map object
const colorMap = {};

function getColorForValue(value) {
  // If we've already assigned a color for this value, reuse it
  if (colorMap[value]) return colorMap[value];

  // Otherwise, generate a new random color and store it
  const newColor = '#' + Math.floor(Math.random() * 16777215).toString(16);
  colorMap[value] = newColor;
  return newColor;
}

function loadAquiLayer(AquiData) {
  Tot_aqui = L.geoJSON(AquiData, {
    style: function(feature) {
      const value = feature.properties.Tot_aqui_p; // property to group by
      return {
        color: 'black',                // outline stroke color
        weight: 2,
        opacity: 0.2,
        fillColor: getAquiferColor(value), // fill color based on property
        fillOpacity: 0.5
      };
    },
    onEachFeature: function(feature, layer) {
      layer.bindPopup(
        "<b>Total Aquifer Thickness:</b> " + feature.properties.Tot_aqui_p
      );
    }
  });
}





// Drainage toggle
document.getElementById("DrainageToggle").addEventListener("change", function(e) {
  if (e.target.checked) {
    if (SWS) SWS.addTo(map);    
    if (Drainage) Drainage.addTo(map);
    if (Waterbodies) Waterbodies.addTo(map);    
  } else {
    if (SWS) map.removeLayer(SWS);     
    if (Drainage) map.removeLayer(Drainage);    
    if (Waterbodies) map.removeLayer(Waterbodies);
  }
});



// MWS toggle
document.getElementById("mwsToggle").addEventListener("change", function(e) {
  if (e.target.checked) {
    if (Microwatersheds) Microwatersheds.addTo(map);
  } else {
    if (Microwatersheds) map.removeLayer(Microwatersheds);
  }
});

// Cadastral toggle
document.getElementById("cadastralToggle").addEventListener("change", function(e) {
  if (e.target.checked) {
    if (Cadastral) Cadastral.addTo(map);
  } else {
    if (Cadastral) map.removeLayer(Cadastral);
  }
});


// LULC toggle
document.getElementById("LULCToggle").addEventListener("change", function(e) {
  if (e.target.checked) {
    if (LULC) LULC.addTo(map);
  } else {
    if (LULC) map.removeLayer(LULC);
  }
});


// Geomorphology toggle
document.getElementById("GeomorphToggle").addEventListener("change", function(e) {
  if (e.target.checked) {
    if (GeoMorph) GeoMorph.addTo(map);
  } else {
    if (GeoMorph) map.removeLayer(GeoMorph);
  }
});

// Soil toggle
document.getElementById("SoilToggle").addEventListener("change", function(e) {
  if (e.target.checked) {
    if (Soil) Soil.addTo(map);
  } else {
    if (Soil) map.removeLayer(Soil);
  }
});

// Lithology toggle
document.getElementById("LithoToggle").addEventListener("change", function(e) {
  if (e.target.checked) {
    if (Lithology) Lithology.addTo(map);
  } else {
    if (Lithology) map.removeLayer(Lithology);
  }
});

// Slope toggle
document.getElementById("SlopeToggle").addEventListener("change", function(e) {
  if (e.target.checked) {
    if (Slope) Slope.addTo(map);
  } else {
    if (Slope) map.removeLayer(Slope);
  }
});



// Total Aquifer Thickness toggle
document.getElementById("AquiToggle").addEventListener("change", function(e) {
  if (e.target.checked) {
    if (Tot_aqui) Tot_aqui.addTo(map);
  } else {
    if (Tot_aqui) map.removeLayer(Tot_aqui);
  }
});


//-- 12. Load the Cadastral Data Dynamically ---

fetch('./Cadastral_singpoly.geojson')
    .then(response => {
        // Check for common errors (like file not found)
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        return response.json();
    })
    .then(data => {
        // This is where we call the main function to process the data
        loadCadasLayer(data); 
    })
    .catch(error => {
        console.error('Whoops, couldn\'t load the Cadastral data!', error);
    });



// Load cadastral layer
let Cadastral;
function loadCadasLayer(CadastralData) {
  Cadastral = L.geoJSON(CadastralData, { 
    // style: function(_feature) {
    //   // Always return blue
    //   return { color: 'blue', weight: 2, opacity: 0.9 };
    // },
    style: {
            color: "#5d4037",
            weight: 1.2,
            fillColor: "#d7ccc8",
            fillOpacity: 0.25      
    },
    onEachFeature: function(feature, layer) {
    layer.on('click', function() {
    

    const surveyNo = feature.properties.Surveynumb;

    const soilSummary = Soil ? getIntersectSummary(feature, Soil.toGeoJSON(), "Text_Leg") : "Layer not loaded";
    const lulcSummary = LULC ? getIntersectSummary(feature, LULC.toGeoJSON(), "LULC_2") : "Layer not loaded";
    const lithoSummary = Lithology ? getIntersectSummary(feature, Lithology.toGeoJSON(), "LITH_UNIT") : "Layer not loaded";
    const geomorphSummary = GeoMorph ? getIntersectSummary(feature, GeoMorph.toGeoJSON(), "DISCR_L3") : "Layer not loaded";
    const Tot_aquiSummary = Tot_aqui ? getIntersectSummary(feature, Tot_aqui.toGeoJSON(), "Tot_aqui_p"): "Layer not Loaded";
    
    // NEW: AET summary based on selected year
    const selectedYear = document.getElementById("yearSelect").value; // e.g. "AET_2017"
    let aetSummary = "Layer not loaded";
    if (AET_layers[selectedYear]) {
      aetSummary = getIntersectSummary(feature, AET_layers[selectedYear].toGeoJSON(), "AET");
    }
    const displayYear = selectedYear.replace("_", " "); 
    document.getElementById("parcelDetails").innerHTML = `
      <b>Survey No:</b> ${surveyNo}<br>
      <b>Soil:</b> ${soilSummary}<br>
      <b>LULC:</b> ${lulcSummary}<br>
      <b>Geomorphology:</b> ${geomorphSummary}<br>
      <b>Lithology:</b> ${lithoSummary}<br>
      <b>Total Aquifer Thickness:</b> ${Tot_aquiSummary}<br>
      <b>${displayYear}:</b> ${aetSummary}
      `;
  });
}
  });
}



function runFullQC() {
  badIntersectionRecords.length = 0; // clear previous results

  console.log("▶ Starting full QC run…");

  Cadastral.eachLayer(layer => {
    const feature = layer.feature;

    // Run intersections once for each layer you compare
    getIntersectSummary(feature, Soil?.toGeoJSON(), "Text_Leg");
    getIntersectSummary(feature, LULC?.toGeoJSON(), "LULC_2");
    getIntersectSummary(feature, Lithology.toGeoJSON(), "LITH_UNIT")
    getIntersectSummary(feature, GeoMorph?.toGeoJSON(), "DISCR_L3");
    getIntersectSummary(feature, Tot_aqui?.toGeoJSON(), "Tot_aqui_p");
    // Add more layers if needed…
  });

  console.log("✔ QC run complete.");
  console.log("Total bad parcels:", badIntersectionRecords.length);

  autoDownloadQC();
}

function autoDownloadQC() {
  if (badIntersectionRecords.length === 0) {
    console.warn("No QC errors found.");
    return;
  }

  let csv = "KGISCadast,Layer,Percentage\n";

  badIntersectionRecords.forEach(r => {
    csv += `${r.KGISCadast},${r.layer},${r.percentage}\n`;
  });

  const blob = new Blob([csv], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");

  a.href = url;
  a.download = "Cadastral_QC_Report.csv";
  a.click();

  URL.revokeObjectURL(url);

  console.log("📁 QC CSV downloaded automatically.");
}


document.getElementById("runQC").addEventListener("click", runFullQC);


function getIntersectSummary(cadastralFeat, otherGeoJSON, attrName) {
  const cGeom = cadastralFeat.geometry.coordinates;

  const intersects = [];   // ← moved outside so all results accumulate

  otherGeoJSON.features.forEach((f, idx) => {
    if (!f?.geometry) return;

    const oGeom = f.geometry.coordinates;

    let result;

    try {
      result = martinez.intersection(cGeom, oGeom);
    } catch (err) {
      console.warn(`Martinez failed on feature ${idx}:`, err);
      return;
    }

    if (!result || result.length === 0) {
      return; // no overlap
    }

    // Convert back to GeoJSON so we can measure area
    const intersectionFeature = {
      type: "Feature",
      geometry: {
        type: "MultiPolygon",
        coordinates: result
      },
      properties: {}
    };

    const area = turf.area(intersectionFeature);
    const type = f.properties?.[attrName] ?? "Unknown";
    const totalArea = turf.area(cadastralFeat);

    // store intersection
    intersects.push({ type: type, area: area });

    // Console output for debugging
    console.log("Cadastral Parcel Area:", totalArea)
    console.group(`🔹 Robust Intersection (Feature ${idx})`);
    console.log("Type:", type);
    console.log("Area:", area);
    console.log("Intersection geometry:", intersectionFeature);
    console.groupEnd();
  });

  // Summary return logic moved OUTSIDE forEach
  const totalArea = turf.area(cadastralFeat);
  if (intersects.length === 0) return "No overlap";


  //--------------------------------------------------------------------
  // ✅ APPENDED CODE: Warn if sum of percentages > 100%
  //--------------------------------------------------------------------
  let sumArea = intersects.reduce((a, b) => a + b.area, 0);
  let sumPerc = (sumArea / totalArea) * 100;

  if (sumPerc > 102) {
    console.warn(
      `⚠ WARNING: For ${attrName}, total intersected percentage is ${sumPerc.toFixed(1)}% (exceeds 100%).`
    );
    badIntersectionRecords.push({
    KGISCadast: cadastralFeat.properties.KGISCadast,
    layer: attrName,
    percentage: sumPerc.toFixed(1)
  });
   
  }
  if (sumPerc < 98) {
    console.warn(
      `⚠ WARNING: For ${attrName}, total intersected percentage is ${sumPerc.toFixed(1)}% (below 100%).`
    );   
    badIntersectionRecords.push({
    KGISCadast: cadastralFeat.properties.KGISCadast,
    layer: attrName,
    percentage: sumPerc.toFixed(1)
  });

  }
  //--------------------------------------------------------------------

// ---- AGGREGATE AREAS BY ATTRIBUTE ----
const totals = {};
intersects.forEach(i => {
  if (!totals[i.type]) totals[i.type] = 0;
  totals[i.type] += i.area;
});

// ---- Build summary, but hide anything below 5% ----
const summary = Object.entries(totals)
  .map(([type, area]) => {
    const perc = (area / totalArea) * 100;
    if (perc < 5) return null; // hide below 5%
    return `${type} (${perc.toFixed(1)}%)`;
  })
  .filter(Boolean) // remove nulls
  .join(", ");

// If everything was below 5%, avoid returning empty text
return summary || "No significant overlap";


}



// Example coordinates (replace with your actual lat/lng)
const cgwbCoords = [ , ];  // [latitude, longitude]

// Add a marker for the CGWB Well
const cgwbMarker = L.marker(cgwbCoords, {
    title: "CGWB Well Location"
}).addTo(map);

// Optional: add a popup with details
cgwbMarker.bindPopup(`
    <b>CGWB Well Location</b><br>
    Location: ${cgwbCoords[0]}, ${cgwbCoords[1]}
`);
