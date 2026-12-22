// Source labels, display labels, units, notes and access observed in Zion (Supervisor).
window.engineFields = {
  "Warehouses": [
    [
      "Name",
      "Warehouse name",
      "Text",
      "Identifies the warehouse used by zones and ZIP records. Keep existing branch codes.",
      "Inline edit"
    ],
    [
      "Address",
      "Address",
      "Text",
      "Street address of the warehouse. Verify placeholder addresses before using them for routing.",
      "Inline edit"
    ],
    [
      "Address ZIP",
      "Warehouse ZIP",
      "5-digit text",
      "Keep leading zeros, including 08854 for NJ1. This is the warehouse location.",
      "Inline edit"
    ],
    [
      "Fuel Area",
      "Fuel region",
      "Region code",
      "Links the warehouse to a regional price list in Fuel.",
      "Inline edit"
    ]
  ],
  "Delivery Zones": [
    [
      "Name",
      "Zone name",
      "Text",
      "Identifies the delivery zone within its warehouse.",
      "Inline edit"
    ],
    [
      "Distance Within",
      "Distance within zone",
      "mi",
      "Distance configured for the zone. Confirm the meaning of zero before changing default zones.",
      "Inline edit"
    ],
    [
      "Warehouse",
      "Warehouse",
      "Warehouse code",
      "Links the zone to its parent warehouse and fuel region.",
      "Inline edit"
    ]
  ],
  "Delivery Subzones": [
    [
      "Subzone Name",
      "Subzone name",
      "Text",
      "Identifies the subzone assigned to individual ZIP codes.",
      "Inline edit"
    ],
    [
      "Default Subzone",
      "Default subzone",
      "Yes / No",
      "Identifies the default subzone within the parent zone.",
      "Inline edit"
    ],
    [
      "Delivery Zone",
      "Delivery zone",
      "Zone code",
      "Keep the parent zone assignment and its warehouse link.",
      "Inline edit"
    ],
    [
      "Vehicle Flat Fee",
      "Flat fee per vehicle",
      "USD/vehicle",
      "Charge associated with the subzone. Verify how it combines with the ZIP surcharge.",
      "Inline edit"
    ],
    [
      "Vehicle Flat Fee Comment",
      "Vehicle flat fee comment",
      "Text",
      "Preserve the original explanation for exceptions or fees.",
      "Inline edit"
    ]
  ],
  "ZIP": [
    [
      "ID",
      "Zion record ID",
      "ID",
      "Preserve the record ID separately from the postal code.",
      "Display only"
    ],
    [
      "ZIP CODE",
      "ZIP code",
      "5-digit text",
      "Match the service address to coverage. Preserve leading zeros.",
      "Inline edit"
    ],
    [
      "BRANCH",
      "Warehouse",
      "Warehouse code",
      "Keep the assigned branch consistent with the parent zone.",
      "Display only"
    ],
    [
      "STATE",
      "State",
      "State code",
      "Two-letter US state code for the service address.",
      "Display only"
    ],
    [
      "CITY",
      "City",
      "Text",
      "City associated with the ZIP code.",
      "Display only"
    ],
    [
      "ASSIGNED ZONE",
      "Delivery zone",
      "Zone code",
      "Select the zone by ID. Preserve the Not assigned option and refresh the subzone list.",
      "Inline edit"
    ],
    [
      "SUBZONE",
      "Delivery subzone",
      "Subzone code",
      "Links to the vehicle fee and default flag in Delivery Subzones.",
      "Inline edit"
    ],
    [
      "FIXED SURCHARGE",
      "ZIP surcharge",
      "USD",
      "Included in ZIP CSV import. No inline editor. Keep separate from the vehicle fee.",
      "Display only"
    ],
    [
      "COVERAGE",
      "Coverage status",
      "Status",
      "Available choices include None, Covered, Review and Excluded. Preserve None as a distinct option.",
      "Inline edit"
    ]
  ],
  "Fuel": [
    [
      "Fuel region",
      "Fuel region",
      "Region code",
      "Keep USA, NJ and CA price lists separate. The warehouse fuel area selects the region.",
      "Region filter"
    ],
    [
      "Name",
      "Fuel type",
      "Fuel grade",
      "Match the vehicle fuel type to a price within the selected region.",
      "Display only"
    ],
    [
      "Current Avg.",
      "Current average",
      "USD/US gal",
      "Base regional fuel price before the surcharge.",
      "Display only"
    ],
    [
      "Yesterday Avg.",
      "Previous day average",
      "USD/US gal",
      "Preserve the previous day's regional price for comparison.",
      "Display only"
    ],
    [
      "Week Ago Avg.",
      "Previous week average",
      "USD/US gal",
      "Regional average one week before the price date.",
      "Display only"
    ],
    [
      "Month Ago Avg.",
      "Previous month average",
      "USD/US gal",
      "Regional average one month before the price date.",
      "Display only"
    ],
    [
      "Year Ago Avg.",
      "Previous year average",
      "USD/US gal",
      "Regional average one year before the price date.",
      "Display only"
    ],
    [
      "Cocharge, %",
      "Fuel surcharge",
      "%",
      "Regional surcharge shown in percent. No edit control was visible for the Supervisor role.",
      "Display only"
    ],
    [
      "Total Price",
      "Fuel price with surcharge",
      "USD/US gal",
      "Check against current average × (1 + surcharge / 100). Preserve source precision.",
      "Display only"
    ],
    [
      "Updated",
      "Last price update",
      "Date and time",
      "Show the regional price refresh time beside the selected region. Zion does not display a time zone.",
      "Display only"
    ]
  ],
  "Vehicles": [
    [
      "Default Interstate Vehicle",
      "Default interstate vehicle",
      "Vehicle ID",
      "Penske 26 ft was selected. Bind this selector to variable #47 and preserve the eligible vehicle list.",
      "Page selector"
    ],
    [
      "Name",
      "Vehicle name",
      "Text",
      "Display name of the vehicle. Preserve the ID referenced by the default vehicle setting.",
      "Inline edit"
    ],
    [
      "Official volume, cu ft",
      "Rated cargo volume",
      "ft³",
      "Nominal cargo space before applying the usable share.",
      "Inline edit"
    ],
    [
      "Effective, %",
      "Usable share",
      "%",
      "Share of rated cargo space available for freight. Keep separate from fallback utilization #37.",
      "Inline edit"
    ],
    [
      "Effective volume, cu ft",
      "Usable cargo volume",
      "ft³",
      "Display rated volume × usable share / 100. Confirm rounding against the existing result.",
      "Display only"
    ],
    [
      "New Price, $",
      "Purchase price",
      "USD",
      "Base purchase price recorded for the vehicle. Retain zero values.",
      "Inline edit"
    ],
    [
      "Sales tax rate, %",
      "Sales tax rate",
      "%",
      "Sales tax percentage recorded for the vehicle purchase.",
      "Inline edit"
    ],
    [
      "Total price, $",
      "Total vehicle price",
      "USD",
      "Editable in Zion. Preserve the stored total even if the purchase price is zero.",
      "Inline edit"
    ],
    [
      "Miles last",
      "Service life",
      "mi",
      "Mileage recorded for vehicle life. Confirm the cost allocation period before using this figure.",
      "Inline edit"
    ],
    [
      "Loaded MPG",
      "Loaded fuel economy",
      "mi/US gal",
      "Loaded miles per US gallon. Divide trip miles by this value to estimate gallons used.",
      "Inline edit"
    ],
    [
      "Fuel",
      "Fuel type",
      "Fuel grade",
      "Selects the matching grade in the regional Fuel table.",
      "Inline edit"
    ],
    [
      "Payload, lbs",
      "Payload limit",
      "lb",
      "Maximum load by weight. Check it separately from cargo volume.",
      "Inline edit"
    ]
  ]
};
