# Polygon-level-spatial_analysis-Javascript
A JavaScript-based WebGIS tool for polygon-level geospatial analysis, cadastral parcel assessment, spatial intersection validation, thematic layer visualization, and automated quality control using Leaflet, GeoJSON, Turf.js, and Martinez polygon clipping.

Overview

This project provides an interactive GIS environment for analyzing individual cadastral parcels using multiple thematic geospatial datasets.

Built using Leaflet.js, GeoJSON, Turf.js, and Martinez Polygon Clipping, the application enables users to visualize spatial datasets, examine polygon-level attributes, perform geometric intersection analysis, and identify spatial inconsistencies through automated quality-control procedures.

The primary objective is to facilitate parcel-level assessment by integrating multiple geospatial parameters into a single interactive mapping environment.

Key Features

1. Interactive WebGIS Visualization

    Interactive map using Leaflet.js.
    
    Satellite basemap integration.
    
    Dynamic loading of GeoJSON datasets.
    
    Interactive thematic layers with visibility controls.
    
    Feature identification through popups and tooltips.

2. Thematic Geospatial Mapping

    Supports visualization of multiple thematic datasets:
    
    Layer
    
    Description
    
    Land Use/Land Cover (LULC)
    
    Land use and land cover classification
    
    Soil
    
    Soil characteristics and classification
    
    Lithology
    
    Geological and lithological units
    
    Geomorphology
    
    Geomorphic landform classification
    
    Slope
    
    Slope percentage classification
    
    Drainage
    
    Stream and drainage network
    
    Waterbodies
    
    Tanks and waterbody features
    
    Watersheds
    
    Sub-watershed and microwatershed boundaries
    
    Aquifer Thickness
    
    Spatial distribution of total aquifer thickness
    
    Actual Evapotranspiration
    
    Year-wise AET mapping (2014–2021)
    
    Cadastral Parcels
    
    Individual parcel boundaries
    
3. Polygon-Level Spatial Analysis

    The application performs spatial intersection analysis between individual cadastral parcels and thematic geospatial layers.

    Key capabilities:

      Polygon intersection using Martinez Polygon Clipping.
      
      Geometric area calculation using Turf.js.
      
      Identification of overlapping thematic features.
      
      Aggregation of intersection areas by attribute categories.
      
      Calculation of the percentage contribution of each thematic category within a cadastral parcel.
      
      Suppression of insignificant intersections below 5% for attribute summaries.

4. Automated Spatial Quality Control

    An automated QC procedure evaluates the intersection coverage of thematic datasets within individual cadastral parcels.
    
    The application checks whether the cumulative intersection area percentage falls within an acceptable tolerance range.

    Quality Control Thresholds:

      Intersection percentage
      
      QC status
      
      Below 98%
      
      Warning
      
      98–102%
      
      Within tolerance
      
      Above 102%
      
      Warning
      
      Parcels failing these checks are recorded for further investigation.
      
5. Automated QC Report Generation

    Identification of cadastral parcels with spatial inconsistencies.
    
    Recording of parcel identifiers and affected thematic layers.
    
    Calculation of intersection percentage deviations.
    
    Automatic generation and download of a CSV-based QC report.
    
    The exported report contains:

      Field
      
      Description
      
      KGISCadast
      
      Cadastral parcel identifier
      
      Layer
      
      Thematic layer associated with the QC issue
      
      Percentage
      
      Calculated intersection percentage
      
      Technology Stack
      
      Technology
      
      Application
      
      JavaScript
      
      Core application logic
      
      Leaflet.js
      
      Interactive WebGIS mapping
      
      GeoJSON
      
      Geospatial data representation
      
      Turf.js
      
      Geometric area calculations
      
      Martinez Polygon Clipping
      
      Polygon intersection operations
      
      HTML
      
      User interface structure
      
      CSS
      
      Interface styling
      
      CSV
      
      Quality-control report export



Project Structure

The application requires an HTML interface, JavaScript code, dependencies, and the corresponding GeoJSON datasets.

Example directory structure:

polygon-level-analysis/
│
├── index.html
├── script.js
│
├── data/
│   ├── Drainage.geojson
│   ├── Waterbodies_artal.geojson
│   ├── SWS_gcs.geojson
│   ├── MWS.geojson
│   ├── LULC_singpoly.geojson
│   ├── Geomorphology_singpoly.geojson
│   ├── Lithology.geojson
│   ├── Soil_singpoly.geojson
│   ├── Slope_D_gcs.geojson
│   ├── Tot_aqui_singpoly.geojson
│   ├── Cadastral_singpoly.geojson
│   │
│   └── AET_2014.geojson
│       ...
│       └── AET_2021.geojson
│
└── README.md

Note: The directory structure is illustrative. Update the fetch paths in the JavaScript if you place datasets inside a separate data directory. The application also requires the corresponding HTML controls and external libraries.

Getting Started

Prerequisites

A modern web browser.

A local development server.

Leaflet.js.

Turf.js.

Martinez Polygon Clipping.
