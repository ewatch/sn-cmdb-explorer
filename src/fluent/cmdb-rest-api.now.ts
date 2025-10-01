import { RestApi } from '@servicenow/sdk/core'

/**
 * CMDB Rule Explorer REST API
 * Provides endpoints for CMDB table hierarchy and rules
 * /api/x_cmdb_prototype_cmdb_explorer
 */

RestApi({
    $id: Now.ID['cmdb-explorer-api'],
    name: 'CMDB Explorer API',
    service_id: 'cmdb_explorer',
    consumes: 'application/json',
    routes: [
        {
            $id: Now.ID['cmdb-hierarchy-get'],
            name: 'hierarchy',
            path: '/hierarchy',
            parameters: [
                {
                    name: 'tableName',
                    required: false,
                    $id: Now.ID['cmdb-hierarchy-get-tableName'],
                    shortDescription: 'The name of the table to get children for. Defaults to cmdb_ci if not provided.'
                }
            ],
            method: 'GET',
            script: script`
                (function process( /*RESTAPIRequest*/ request, /*RESTAPIResponse*/ response) {

                    var tableName = request.queryParams.tableName;
                    var children = [];

                    if (!tableName) {
                        tableName = 'cmdb_ci'; // Startpunkt, falls kein Parameter übergeben wird
                    }

                    try {
                        // GlideRecord-Abfrage auf die Metadaten-Tabelle der Tabellen
                        var grTable = new GlideRecord('sys_db_object');
                        grTable.addQuery('super_class.name', tableName);
                        // Remove sys_scope filter if it's causing issues
                        // grTable.addQuery('sys_scope', 'GLOBAL'); 
                        grTable.query();

                        while (grTable.next()) {
                            var tableName = grTable.getValue('name');
                            children.push({
                                "name": tableName,
                                "label": grTable.getDisplayValue('label') || tableName,
                                "hasChildren": hasChildren(tableName) // Prüfen, ob dieser Knoten selbst Kinder hat
                            });
                        }

                        response.setStatus(200);
                        response.setBody(children);
                    } catch (e) {
                        gs.log("Error in hierarchy API: " + e.message, "CMDB Explorer");
                        response.setStatus(500);
                        response.setBody({
                            error: "Failed to retrieve hierarchy: " + e.message,
                            children: children
                        });
                    }

                    // Hilfsfunktion, um zu prüfen, ob eine Tabelle Untertabellen hat
                    function hasChildren(tableName) {
                        try {
                            var grCheck = new GlideRecord('sys_db_object');
                            grCheck.addQuery('super_class.name', tableName);
                            grCheck.setLimit(1);
                            grCheck.query();
                            return grCheck.hasNext();
                        } catch (e) {
                            gs.log("Error checking children for " + tableName + ": " + e.message, "CMDB Explorer");
                            return false;
                        }
                    }

                })(request, response);
            `,
        },
        {
            $id: Now.ID['cmdb-rules-get'],
            name: 'rules',
            path: '/rules',
            parameters: [
                {
                    name: 'tableName',
                    required: false,
                    $id: Now.ID['cmdb-rules-get-tableName'],
                    shortDescription: 'The name of the table to get children for. Defaults to cmdb_ci if not provided.'
                }
            ],
            method: 'GET',
            script: script`
                (function process( /*RESTAPIRequest*/ request, /*RESTAPIResponse*/ response) {

                    var tableName = request.queryParams.tableName;
                    if (!tableName) {
                        response.setStatus(400);
                        response.setBody({ 'error': 'tableName parameter is required' });
                        return;
                    }

                    var rules = {
                        identification: [],
                        reconciliation: []
                    };

                    // 1. Identification Rules (korrigiert)
                    // Zuerst den Haupteintrag in 'cmdb_identifier' finden, der für die Klasse gilt.
                    var grIdentifier = new GlideRecord('cmdb_identifier');
                    grIdentifier.addQuery('applies_to', tableName);
                    grIdentifier.query();

                    if (grIdentifier.next()) {
                        var identifierSysId = grIdentifier.getUniqueValue();

                        // Dann alle zugehörigen Regeleinträge aus 'cmdb_identifier_entry' abrufen.
                        var grEntry = new GlideRecord('cmdb_identifier_entry');
                        grEntry.addQuery('identifier', identifierSysId);
                        grEntry.orderBy('order');
                        grEntry.query();
                        
                        var ruleDescription = "Kriterien: ";
                        var criteria = [];
                        while (grEntry.next()) {
                            // Sammelt die Attribute, die zur Identifizierung verwendet werden.
                            criteria.push(grEntry.getDisplayValue('attributes'));
                        }
                        
                        if(criteria.length > 0){
                            rules.identification.push({
                                "name": grIdentifier.getDisplayValue('name') || "Standard Identifier",
                                "priority": grIdentifier.getValue('priority'),
                                "description": ruleDescription + criteria.join(', ')
                            });
                        }
                    }

                    // 2. Reconciliation Rules (korrigiert)
                    // Direkte Abfrage auf 'cmdb_reconciliation_definition'.
                    var grRecon = new GlideRecord('cmdb_reconciliation_definition');
                    grRecon.addQuery('applies_to', tableName);
                    grRecon.query();
                    
                    while (grRecon.next()) {
                        rules.reconciliation.push({
                            "name": grRecon.getDisplayValue('discovery_source') + " Rule" || "Reconciliation Rule",
                            "priority": grRecon.getValue('priority'),
                            "active": grRecon.getValue('active'),
                            // 'attributes' enthält eine kommaseparierte Liste der Attribute.
                            "attributes": grRecon.getValue('attributes')
                        });
                    }

                    response.setStatus(200);
                    response.setBody(rules);

                })(request, response);
            `,
        },
        {
            $id: Now.ID['cmdb-search-get'],
            name: 'search',
            path: '/search',
            parameters: [
                {
                    name: 'searchTerm',
                    required: true,
                    $id: Now.ID['cmdb-search-get-searchTerm'],
                    shortDescription: 'The search term to look for in table names or labels'
                }
            ],
            method: 'GET',
            script: script`
                (function process( /*RESTAPIRequest*/ request, /*RESTAPIResponse*/ response) {

                    var searchTerm = request.queryParams.searchTerm;
                    if (!searchTerm) {
                        response.setStatus(400);
                        response.setBody({ 'error': 'searchTerm parameter is required' });
                        return;
                    }

                    var results = [];
                    
                    try {
                        // Search for tables by name or label
                        var grTable = new GlideRecord('sys_db_object');
                        var qc = grTable.addQuery('name', 'CONTAINS', searchTerm);
                        qc.addOrCondition('label', 'CONTAINS', searchTerm);
                        
                        grTable.orderBy('name');
                        grTable.query();

                        while (grTable.next()) {
                            var tableName = grTable.getValue('name');
                            var label = grTable.getDisplayValue('label') || tableName;
                            
                            // Check if this table is CMDB related by checking if it extends from cmdb_ci
                            if (isCMDBTable(tableName)) {
                                // Get the hierarchy path to root
                                var hierarchyPath = getHierarchyPath(tableName);
                                
                                results.push({
                                    "name": tableName,
                                    "label": label,
                                    "hierarchyPath": hierarchyPath,
                                    "hasChildren": hasChildren(tableName)
                                });
                            }
                        }

                        response.setStatus(200);
                        response.setBody(results);
                    } catch (e) {
                        gs.log("Error in search API: " + e.message, "CMDB Explorer");
                        response.setStatus(500);
                        response.setBody({
                            error: "Failed to search: " + e.message,
                            results: results
                        });
                    }

                    // Function to check if a table is CMDB-related by walking up the hierarchy
                    function isCMDBTable(tableName) {
                        try {
                            var currentTable = tableName;
                            var maxDepth = 20; // Prevent infinite loops
                            var depth = 0;
                            
                            while (currentTable && depth < maxDepth) {
                                if (currentTable === 'cmdb_ci') {
                                    return true;
                                }
                                
                                var grCurrent = new GlideRecord('sys_db_object');
                                grCurrent.addQuery('name', currentTable);
                                grCurrent.query();
                                
                                if (grCurrent.next()) {
                                    var superClass = grCurrent.getValue('super_class');
                                    if (superClass) {
                                        var grSuper = new GlideRecord('sys_db_object');
                                        grSuper.get(superClass);
                                        currentTable = grSuper.getValue('name');
                                    } else {
                                        break;
                                    }
                                } else {
                                    break;
                                }
                                depth++;
                            }
                            return false;
                        } catch (e) {
                            gs.log("Error checking if table is CMDB: " + e.message, "CMDB Explorer");
                            return false;
                        }
                    }

                    // Function to get the complete hierarchy path from a table to the root
                    function getHierarchyPath(tableName) {
                        var path = [];
                        var currentTable = tableName;
                        var maxDepth = 20; // Prevent infinite loops
                        var depth = 0;
                        
                        try {
                            while (currentTable && currentTable !== 'cmdb_ci' && depth < maxDepth) {
                                var grCurrent = new GlideRecord('sys_db_object');
                                grCurrent.addQuery('name', currentTable);
                                grCurrent.query();
                                
                                if (grCurrent.next()) {
                                    // Use toString() to properly serialize the values
                                    path.unshift({
                                        name: currentTable.toString(),
                                        label: (grCurrent.getDisplayValue('label') || currentTable).toString()
                                    });
                                    
                                    var superClass = grCurrent.getValue('super_class');
                                    if (superClass) {
                                        var grSuper = new GlideRecord('sys_db_object');
                                        grSuper.get(superClass);
                                        currentTable = grSuper.getValue('name');
                                    } else {
                                        break;
                                    }
                                } else {
                                    break;
                                }
                                depth++;
                            }
                            
                            // Add cmdb_ci as the root if we reached it and it's not already included
                            if (currentTable === 'cmdb_ci' && (path.length === 0 || path[0].name !== 'cmdb_ci')) {
                                path.unshift({
                                    name: 'cmdb_ci',
                                    label: 'Configuration Item'
                                });
                            }
                        } catch (e) {
                            gs.log("Error building hierarchy path for " + tableName + ": " + e.message, "CMDB Explorer");
                        }
                        
                        return path;
                    }

                    // Function to check if a table has children
                    function hasChildren(tableName) {
                        try {
                            var grCheck = new GlideRecord('sys_db_object');
                            grCheck.addQuery('super_class.name', tableName.toString());
                            grCheck.setLimit(1);
                            grCheck.query();
                            return grCheck.hasNext();
                        } catch (e) {
                            gs.log("Error checking children for " + tableName + ": " + e.message, "CMDB Explorer");
                            return false;
                        }
                    }

                })(request, response);
            `,
        },
    ],
})