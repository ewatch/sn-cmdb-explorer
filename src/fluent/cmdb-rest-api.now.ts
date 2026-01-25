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
                        gs.info("Error in hierarchy API: " + e.message, "CMDB Explorer");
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
                            gs.info("Error checking children for " + tableName + ": " + e.message, "CMDB Explorer");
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
                        gs.info("Error in search API: " + e.message, "CMDB Explorer");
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
                            gs.info("Error checking if table is CMDB: " + e.message, "CMDB Explorer");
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
                            gs.info("Error building hierarchy path for " + tableName + ": " + e.message, "CMDB Explorer");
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
                            gs.info("Error checking children for " + tableName + ": " + e.message, "CMDB Explorer");
                            return false;
                        }
                    }

                })(request, response);
            `,
        },
        {
            $id: Now.ID['cmdb-reconciliation-analyze-get'],
            name: 'reconciliation/analyze',
            path: '/reconciliation/analyze',
            parameters: [
                {
                    name: 'tableName',
                    required: true,
                    $id: Now.ID['cmdb-reconciliation-analyze-tableName'],
                    shortDescription: 'The name of the CI class to analyze reconciliation rules for'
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

                    var result = {
                        className: tableName,
                        hierarchyPath: [],
                        allRules: [],
                        effectiveRules: [],
                        conflicts: [],
                        warnings: []
                    };

                    try {
                        // 1. Build hierarchy path from root to this class
                        result.hierarchyPath = buildHierarchyPath(tableName);
                        
                        // 2. Collect all reconciliation rules from this class and ancestors
                        result.allRules = collectAllRules(tableName, result.hierarchyPath);
                        
                        // 3. Calculate effective rules based on precedence
                        var precedenceResult = calculatePrecedence(result.allRules);
                        result.effectiveRules = precedenceResult.effective;
                        result.conflicts = precedenceResult.conflicts;
                        result.warnings = precedenceResult.warnings;

                        response.setStatus(200);
                        response.setBody(result);
                    } catch (e) {
                        gs.info("Error in reconciliation analyze API: " + e.message, "CMDB Explorer");
                        response.setStatus(500);
                        response.setBody({
                            error: "Failed to analyze reconciliation rules: " + e.message,
                            result: result
                        });
                    }

                    // Build hierarchy path from root to target class
                    function buildHierarchyPath(targetTable) {
                        var path = [];
                        var currentTable = targetTable;
                        var maxDepth = 20;
                        var depth = 0;
                        
                        while (currentTable && depth < maxDepth) {
                            var grCurrent = new GlideRecord('sys_db_object');
                            grCurrent.addQuery('name', currentTable);
                            grCurrent.query();
                            
                            if (grCurrent.next()) {
                                path.unshift({
                                    name: currentTable.toString(),
                                    label: (grCurrent.getDisplayValue('label') || currentTable).toString()
                                });
                                
                                if (currentTable === 'cmdb_ci') {
                                    break;
                                }
                                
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
                        
                        return path;
                    }

                    // Collect all rules from the class and its ancestors
                    function collectAllRules(targetTable, hierarchyPath) {
                        var allRules = [];
                        
                        // Iterate through hierarchy from root to target
                        for (var i = 0; i < hierarchyPath.length; i++) {
                            var className = hierarchyPath[i].name;
                            var isDirect = (className === targetTable);
                            
                            var grRecon = new GlideRecord('cmdb_reconciliation_definition');
                            grRecon.addQuery('applies_to', className);
                            grRecon.query();
                            
                            while (grRecon.next()) {
                                var attributes = grRecon.getValue('attributes');
                                var isApplyToAll = (!attributes || attributes === '' || attributes === '*');
                                
                                allRules.push({
                                    sysId: grRecon.getUniqueValue().toString(),
                                    name: (grRecon.getDisplayValue('name') || 'Reconciliation Rule').toString(),
                                    className: className.toString(),
                                    classLabel: hierarchyPath[i].label.toString(),
                                    isDirect: isDirect,
                                    attributes: attributes ? attributes.toString() : '*',
                                    isApplyToAll: isApplyToAll,
                                    priority: grRecon.getValue('priority') ? parseInt(grRecon.getValue('priority')) : 100,
                                    active: grRecon.getValue('active').toString() === 'true',
                                    discoverySource: grRecon.getDisplayValue('discovery_source') || '',
                                    dataSource: grRecon.getDisplayValue('data_source') || ''
                                });
                            }
                        }
                        
                        return allRules;
                    }

                    // Calculate precedence and detect conflicts
                    function calculatePrecedence(allRules) {
                        var effectiveRules = [];
                        var conflicts = [];
                        var warnings = [];
                        var attributeMap = {}; // Map of attribute -> array of rules
                        
                        // Group rules by attribute
                        for (var i = 0; i < allRules.length; i++) {
                            var rule = allRules[i];
                            
                            if (!rule.active) {
                                continue; // Skip inactive rules
                            }
                            
                            if (rule.isApplyToAll) {
                                if (!attributeMap['*']) {
                                    attributeMap['*'] = [];
                                }
                                attributeMap['*'].push(rule);
                            } else {
                                var attrs = rule.attributes.split(',');
                                for (var j = 0; j < attrs.length; j++) {
                                    var attr = attrs[j].trim();
                                    if (!attributeMap[attr]) {
                                        attributeMap[attr] = [];
                                    }
                                    attributeMap[attr].push(rule);
                                }
                            }
                        }
                        
                        // Apply precedence rules for each attribute
                        for (var attr in attributeMap) {
                            var rulesForAttr = attributeMap[attr];
                            
                            if (rulesForAttr.length === 1) {
                                effectiveRules.push({
                                    attribute: attr,
                                    rule: rulesForAttr[0],
                                    precedenceLevel: 1,
                                    precedenceReason: 'Only rule for this attribute'
                                });
                            } else {
                                // Multiple rules - apply precedence logic
                                var sorted = sortByPrecedence(rulesForAttr, attr);
                                var winner = sorted[0];
                                
                                effectiveRules.push({
                                    attribute: attr,
                                    rule: winner.rule,
                                    precedenceLevel: winner.level,
                                    precedenceReason: winner.reason
                                });
                                
                                // Check for conflicts
                                if (sorted.length > 1 && sorted[0].level === sorted[1].level) {
                                    conflicts.push({
                                        attribute: attr,
                                        conflictingRules: [sorted[0].rule, sorted[1].rule],
                                        reason: 'Multiple rules at same precedence level'
                                    });
                                }
                            }
                        }
                        
                        // Check for "Apply to all" rules that might be overridden
                        if (attributeMap['*'] && attributeMap['*'].length > 0) {
                            var specificAttrs = [];
                            for (var attr in attributeMap) {
                                if (attr !== '*') {
                                    specificAttrs.push(attr);
                                }
                            }
                            
                            if (specificAttrs.length > 0) {
                                warnings.push({
                                    type: 'apply_to_all_overridden',
                                    message: 'Apply to all rules are overridden for specific attributes: ' + specificAttrs.join(', '),
                                    affectedAttributes: specificAttrs
                                });
                            }
                        }
                        
                        return {
                            effective: effectiveRules,
                            conflicts: conflicts,
                            warnings: warnings
                        };
                    }

                    // Sort rules by precedence (higher precedence = lower index)
                    function sortByPrecedence(rules, attribute) {
                        var sorted = [];
                        
                        for (var i = 0; i < rules.length; i++) {
                            var rule = rules[i];
                            var level = 99;
                            var reason = '';
                            
                            // Rule 1: Specific attribute > Apply to all
                            if (!rule.isApplyToAll && attribute !== '*') {
                                level = 1;
                                reason = 'Specific attribute rule';
                            } else if (rule.isApplyToAll) {
                                level = 3;
                                reason = 'Apply to all attributes';
                            }
                            
                            // Rule 2: Direct class > Inherited
                            if (rule.isDirect) {
                                level = Math.min(level, 1);
                                reason = 'Direct class rule';
                            } else {
                                level += 1;
                                reason = 'Inherited from ' + rule.classLabel;
                            }
                            
                            // Rule 3: Priority (only within same precedence level)
                            sorted.push({
                                rule: rule,
                                level: level,
                                priority: rule.priority,
                                reason: reason
                            });
                        }
                        
                        // Sort: lower level first, then higher priority
                        sorted.sort(function(a, b) {
                            if (a.level !== b.level) {
                                return a.level - b.level;
                            }
                            return b.priority - a.priority; // Higher priority first
                        });
                        
                        return sorted;
                    }

                })(request, response);
            `,
        },
        {
            $id: Now.ID['cmdb-reconciliation-lookup-post'],
            name: 'reconciliation/lookup',
            path: '/reconciliation/lookup',
            method: 'POST',
            script: script`
                (function process( /*RESTAPIRequest*/ request, /*RESTAPIResponse*/ response) {

                    var requestBody = request.body.data;
                    var tableName = requestBody.tableName;
                    var attributes = requestBody.attributes; // Array of attribute names

                    if (!tableName || !attributes || !Array.isArray(attributes)) {
                        response.setStatus(400);
                        response.setBody({ 
                            'error': 'tableName (string) and attributes (array) are required in request body' 
                        });
                        return;
                    }

                    var result = {
                        className: tableName,
                        requestedAttributes: attributes,
                        matchingRules: []
                    };

                    try {
                        // Get hierarchy path
                        var hierarchyPath = buildHierarchyPath(tableName);
                        
                        // Collect all rules
                        var allRules = collectAllRules(tableName, hierarchyPath);
                        
                        // Find rules that cover the requested attributes
                        for (var i = 0; i < attributes.length; i++) {
                            var attr = attributes[i].trim();
                            var matchingRules = findRulesForAttribute(attr, allRules);
                            
                            if (matchingRules.length > 0) {
                                // Sort by precedence
                                var sorted = sortByPrecedence(matchingRules, attr);
                                
                                result.matchingRules.push({
                                    attribute: attr,
                                    rules: sorted,
                                    effectiveRule: sorted[0], // Highest precedence
                                    alternativeRules: sorted.slice(1)
                                });
                            } else {
                                result.matchingRules.push({
                                    attribute: attr,
                                    rules: [],
                                    effectiveRule: null,
                                    alternativeRules: [],
                                    warning: 'No reconciliation rule found for this attribute'
                                });
                            }
                        }

                        response.setStatus(200);
                        response.setBody(result);
                    } catch (e) {
                        gs.info("Error in reconciliation lookup API: " + e.message, "CMDB Explorer");
                        response.setStatus(500);
                        response.setBody({
                            error: "Failed to lookup reconciliation rules: " + e.message,
                            result: result
                        });
                    }

                    // Find all rules that apply to a specific attribute
                    function findRulesForAttribute(attribute, allRules) {
                        var matching = [];
                        
                        for (var i = 0; i < allRules.length; i++) {
                            var rule = allRules[i];
                            
                            if (!rule.active) {
                                continue;
                            }
                            
                            // Check if rule applies to this attribute
                            if (rule.isApplyToAll) {
                                matching.push(rule);
                            } else {
                                var attrs = rule.attributes.split(',');
                                for (var j = 0; j < attrs.length; j++) {
                                    if (attrs[j].trim() === attribute) {
                                        matching.push(rule);
                                        break;
                                    }
                                }
                            }
                        }
                        
                        return matching;
                    }

                    // Reuse helper functions from analyze endpoint
                    function buildHierarchyPath(targetTable) {
                        var path = [];
                        var currentTable = targetTable;
                        var maxDepth = 20;
                        var depth = 0;
                        
                        while (currentTable && depth < maxDepth) {
                            var grCurrent = new GlideRecord('sys_db_object');
                            grCurrent.addQuery('name', currentTable);
                            grCurrent.query();
                            
                            if (grCurrent.next()) {
                                path.unshift({
                                    name: currentTable.toString(),
                                    label: (grCurrent.getDisplayValue('label') || currentTable).toString()
                                });
                                
                                if (currentTable === 'cmdb_ci') {
                                    break;
                                }
                                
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
                        
                        return path;
                    }

                    function collectAllRules(targetTable, hierarchyPath) {
                        var allRules = [];
                        
                        for (var i = 0; i < hierarchyPath.length; i++) {
                            var className = hierarchyPath[i].name;
                            var isDirect = (className === targetTable);
                            
                            var grRecon = new GlideRecord('cmdb_reconciliation_definition');
                            grRecon.addQuery('applies_to', className);
                            grRecon.query();
                            
                            while (grRecon.next()) {
                                var attributes = grRecon.getValue('attributes');
                                var isApplyToAll = (!attributes || attributes === '' || attributes === '*');
                                
                                allRules.push({
                                    sysId: grRecon.getUniqueValue().toString(),
                                    name: (grRecon.getDisplayValue('name') || 'Reconciliation Rule').toString(),
                                    className: className.toString(),
                                    classLabel: hierarchyPath[i].label.toString(),
                                    isDirect: isDirect,
                                    attributes: attributes ? attributes.toString() : '*',
                                    isApplyToAll: isApplyToAll,
                                    priority: grRecon.getValue('priority') ? parseInt(grRecon.getValue('priority')) : 100,
                                    active: grRecon.getValue('active').toString() === 'true',
                                    discoverySource: grRecon.getDisplayValue('discovery_source') || '',
                                    dataSource: grRecon.getDisplayValue('data_source') || ''
                                });
                            }
                        }
                        
                        return allRules;
                    }

                    function sortByPrecedence(rules, attribute) {
                        var sorted = [];
                        
                        for (var i = 0; i < rules.length; i++) {
                            var rule = rules[i];
                            var level = 99;
                            var reason = '';
                            
                            if (!rule.isApplyToAll && attribute !== '*') {
                                level = 1;
                                reason = 'Specific attribute rule';
                            } else if (rule.isApplyToAll) {
                                level = 3;
                                reason = 'Apply to all attributes';
                            }
                            
                            if (rule.isDirect) {
                                level = Math.min(level, 1);
                                reason = 'Direct class rule';
                            } else {
                                level += 1;
                                reason = 'Inherited from ' + rule.classLabel;
                            }
                            
                            sorted.push({
                                rule: rule,
                                level: level,
                                priority: rule.priority,
                                reason: reason
                            });
                        }
                        
                        sorted.sort(function(a, b) {
                            if (a.level !== b.level) {
                                return a.level - b.level;
                            }
                            return b.priority - a.priority;
                        });
                        
                        return sorted;
                    }

                })(request, response);
            `,
        },
        {
            $id: Now.ID['cmdb-reconciliation-execution-order-get'],
            name: 'reconciliation/execution-order',
            path: '/reconciliation/execution-order',
            parameters: [
                {
                    $id: Now.ID['cmdb-reconciliation-execution-order-tableName'],
                    name: 'tableName',
                    required: true,
                    shortDescription: 'The name of the CI class to get execution order for'
                },
                {
                    $id: Now.ID['cmdb-reconciliation-execution-order-attribute'],
                    name: 'attribute',
                    required: false,
                    shortDescription: 'Optional attribute name to filter rules'
                }
            ],
            method: 'GET',
            script: script`
                (function process( /*RESTAPIRequest*/ request, /*RESTAPIResponse*/ response) {

                    var tableName = request.queryParams.tableName;
                    var selectedAttribute = request.queryParams.attribute || null;

                    if (!tableName) {
                        response.setStatus(400);
                        response.setBody({ 'error': 'tableName parameter is required' });
                        return;
                    }
                    
                    gs.info("[Rule Exec Order] ===== Starting execution order for: " + tableName + " =====", "CMDB Explorer");
                    if (selectedAttribute) {
                        gs.info("[Rule Exec Order] Filtering by attribute: " + selectedAttribute, "CMDB Explorer");
                    }

                    var result = {
                        className: tableName,
                        hierarchyPath: [],
                        selectedAttribute: selectedAttribute,
                        rulesInExecutionOrder: [],
                        classLevelGroups: [],
                        multisourceEnabled: false
                    };

                    try {
                        // Build hierarchy path from target to root
                        var hierarchyPath = buildHierarchyPath(tableName);
                        result.hierarchyPath = hierarchyPath;
                        
                        gs.info("[Rule Exec Order] Hierarchy path: " + JSON.stringify(hierarchyPath.map(function(h) { return h.name; })), "CMDB Explorer");

                        // Check if multisource is enabled (for dynamic rules)
                        var multisourceEnabled = gs.getProperty('glide.identification_engine.multisource_enabled', 'false') === 'true';
                        result.multisourceEnabled = multisourceEnabled;
                        
                        gs.info("[Rule Exec Order] Multisource enabled: " + multisourceEnabled, "CMDB Explorer");

                        // Collect rules in execution order
                        var executionOrder = 1;
                        var classLevel = 1;

                        // Iterate from most specific (target/child) to most generic (root/parent)
                        // hierarchyPath[0] = most specific child, hierarchyPath[length-1] = most generic root
                        for (var i = 0; i < hierarchyPath.length; i++) {
                            var currentClass = hierarchyPath[i];
                            var classRules = [];

                            // 1. Dynamic reconciliation rules (if enabled)
                            if (multisourceEnabled) {
                                var dynamicRules = fetchDynamicRules(currentClass.name, tableName);
                                for (var d = 0; d < dynamicRules.length; d++) {
                                    var dynRule = dynamicRules[d];
                                    var matchesAttr = checkAttributeMatch(dynRule, selectedAttribute);
                                    
                                    dynRule.executionOrder = executionOrder++;
                                    dynRule.classLevel = classLevel;
                                    dynRule.matchesAttribute = matchesAttr;
                                    
                                    classRules.push(dynRule);
                                    result.rulesInExecutionOrder.push(dynRule);
                                }
                            }

                            // 2. Static reconciliation rules - specific (with attributes)
                            var staticSpecific = fetchStaticRules(currentClass.name, tableName, false);
                            staticSpecific.sort(function(a, b) {
                                return (a.priority || 100) - (b.priority || 100);
                            });
                            
                            for (var s = 0; s < staticSpecific.length; s++) {
                                var specRule = staticSpecific[s];
                                var matchesAttr = checkAttributeMatch(specRule, selectedAttribute);
                                
                                specRule.executionOrder = executionOrder++;
                                specRule.classLevel = classLevel;
                                specRule.matchesAttribute = matchesAttr;
                                
                                classRules.push(specRule);
                                result.rulesInExecutionOrder.push(specRule);
                            }

                            // 3. Static reconciliation rules - generic (all attributes)
                            var staticGeneric = fetchStaticRules(currentClass.name, tableName, true);
                            staticGeneric.sort(function(a, b) {
                                return (a.priority || 100) - (b.priority || 100);
                            });
                            
                            for (var g = 0; g < staticGeneric.length; g++) {
                                var genRule = staticGeneric[g];
                                var matchesAttr = checkAttributeMatch(genRule, selectedAttribute);
                                
                                genRule.executionOrder = executionOrder++;
                                genRule.classLevel = classLevel;
                                genRule.matchesAttribute = matchesAttr;
                                
                                classRules.push(genRule);
                                result.rulesInExecutionOrder.push(genRule);
                            }

                            // Add class level group
                            gs.info("[Rule Exec Order] Class level " + classLevel + " (" + currentClass.name + "): " + classRules.length + " rules", "CMDB Explorer");
                            
                            result.classLevelGroups.push({
                                className: currentClass.name,
                                classLabel: currentClass.label,
                                level: classLevel,
                                rules: classRules
                            });

                            classLevel++;
                        }

                        gs.info("[Rule Exec Order] ===== SUMMARY: Found " + result.rulesInExecutionOrder.length + " total rules across " + result.classLevelGroups.length + " class levels =====", "CMDB Explorer");
                        
                        response.setStatus(200);
                        response.setBody(result);
                    } catch (e) {
                        gs.info("[Rule Exec Order] ERROR: " + e.message, "CMDB Explorer");
                        gs.info("Error in reconciliation execution-order API: " + e.message, "CMDB Explorer");
                        response.setStatus(500);
                        response.setBody({
                            error: "Failed to get execution order: " + e.message,
                            result: result
                        });
                    }

                    // Build hierarchy path from target to root
                    function buildHierarchyPath(targetTable) {
                        gs.info("[Rule Exec Order] buildHierarchyPath called for: " + targetTable, "CMDB Explorer");
                        
                        var path = [];
                        var currentTable = targetTable;
                        var depth = 0;
                        var maxDepth = 20;

                        while (depth < maxDepth) {
                            gs.info("[Rule Exec Order] Looking up class: " + currentTable + " (depth: " + depth + ")", "CMDB Explorer");
                            
                            var grCurrent = new GlideRecord('sys_db_object');
                            grCurrent.addQuery('name', currentTable);
                            grCurrent.query();
                            
                            if (grCurrent.next()) {
                                gs.info("[Rule Exec Order] Found class: " + currentTable + ", label: " + grCurrent.getDisplayValue('label'), "CMDB Explorer");
                                
                                path.push({
                                    name: currentTable.toString(),
                                    label: (grCurrent.getDisplayValue('label') || currentTable).toString()
                                });
                                
                                if (currentTable === 'cmdb_ci') {
                                    gs.info("[Rule Exec Order] Reached root (cmdb_ci), stopping", "CMDB Explorer");
                                    break;
                                }
                                
                                var superClass = grCurrent.getValue('super_class');
                                gs.info("[Rule Exec Order] Super class reference: " + superClass, "CMDB Explorer");
                                
                                if (superClass) {
                                    var grSuper = new GlideRecord('sys_db_object');
                                    grSuper.addQuery('sys_id', superClass);
                                    grSuper.query();
                                    
                                    if (grSuper.next()) {
                                        var superName = grSuper.getValue('name');
                                        gs.info("[Rule Exec Order] Super class name: " + superName, "CMDB Explorer");
                                        currentTable = superName;
                                    } else {
                                        gs.info("[Rule Exec Order] Could not find super class with sys_id: " + superClass, "CMDB Explorer");
                                        break;
                                    }
                                } else {
                                    gs.info("[Rule Exec Order] No super class found, stopping", "CMDB Explorer");
                                    break;
                                }
                            } else {
                                gs.info("[Rule Exec Order] ERROR: Could not find class in sys_db_object: " + currentTable, "CMDB Explorer");
                                break;
                            }
                            depth++;
                        }
                        
                        gs.info("[Rule Exec Order] buildHierarchyPath returning " + path.length + " levels", "CMDB Explorer");
                        
                        return path;
                    }

                    // Fetch dynamic reconciliation rules
                    function fetchDynamicRules(className, targetTable) {
                        var rules = [];
                        
                        gs.info("[Rule Exec Order] Fetching dynamic rules for class: " + className, "CMDB Explorer");
                        
                        var grDynamic = new GlideRecord('cmdb_dynamic_reconciliation_definition');
                        grDynamic.addQuery('applies_to', className);
                        grDynamic.query();
                        
                        var count = grDynamic.getRowCount();
                        gs.info("[Rule Exec Order] Found " + count + " dynamic rules for " + className, "CMDB Explorer");
                        
                        while (grDynamic.next()) {
                            var attributes = grDynamic.getValue('attributes');
                            var isGeneric = (!attributes || attributes === '' || attributes === '*');
                            var condition = grDynamic.getValue('condition') || '';
                            
                            rules.push({
                                sysId: grDynamic.getUniqueValue().toString(),
                                name: (grDynamic.getDisplayValue('name') || 'Dynamic Rule').toString(),
                                ruleType: 'dynamic',
                                className: className.toString(),
                                classLabel: getClassLabel(className),
                                attributes: attributes ? attributes.toString() : '*',
                                isGeneric: isGeneric,
                                priority: 0,
                                active: grDynamic.getValue('active').toString() === 'true',
                                filterCondition: condition.toString(),
                                discoverySource: grDynamic.getDisplayValue('data_source') || 'Dynamic',
                                dataSource: grDynamic.getDisplayValue('data_source') || ''
                            });
                        }
                        
                        return rules;
                    }

                    // Fetch static reconciliation rules
                    function fetchStaticRules(className, targetTable, genericOnly) {
                        var rules = [];
                        
                        gs.info("[Rule Exec Order] Fetching static rules for class: " + className + ", genericOnly: " + genericOnly, "CMDB Explorer");
                        
                        var grStatic = new GlideRecord('cmdb_reconciliation_definition');
                        grStatic.addQuery('applies_to', className);
                        grStatic.query();
                        
                        var totalCount = grStatic.getRowCount();
                        gs.info("[Rule Exec Order] Found " + totalCount + " total static rules for " + className, "CMDB Explorer");
                        
                        while (grStatic.next()) {
                            var attributes = grStatic.getValue('attributes');
                            var isGeneric = (!attributes || attributes === '' || attributes === '*');
                            
                            var ruleName = grStatic.getDisplayValue('name') || 'Static Rule';
                            
                            // Filter based on genericOnly flag
                            if (genericOnly && !isGeneric) {
                                gs.info("[Rule Exec Order] Skipping specific rule: " + ruleName + " (looking for generic only)", "CMDB Explorer");
                                continue;
                            }
                            if (!genericOnly && isGeneric) {
                                gs.info("[Rule Exec Order] Skipping generic rule: " + ruleName + " (looking for specific only)", "CMDB Explorer");
                                continue;
                            }
                            
                            gs.info("[Rule Exec Order] Adding " + (isGeneric ? "generic" : "specific") + " rule: " + ruleName + " (attrs: " + (attributes || '*') + ")", "CMDB Explorer");
                            
                            var condition = grStatic.getValue('condition') || '';
                            
                            rules.push({
                                sysId: grStatic.getUniqueValue().toString(),
                                name: (grStatic.getDisplayValue('name') || 'Static Rule').toString(),
                                ruleType: 'static',
                                className: className.toString(),
                                classLabel: getClassLabel(className),
                                attributes: attributes ? attributes.toString() : '*',
                                isGeneric: isGeneric,
                                priority: grStatic.getValue('priority') ? parseInt(grStatic.getValue('priority')) : 100,
                                active: grStatic.getValue('active').toString() === 'true',
                                filterCondition: condition.toString(),
                                discoverySource: grStatic.getDisplayValue('discovery_source') || 'Static',
                                dataSource: grStatic.getDisplayValue('data_source') || ''
                            });
                        }
                        
                        gs.info("[Rule Exec Order] Returning " + rules.length + " " + (genericOnly ? "generic" : "specific") + " static rules for " + className, "CMDB Explorer");
                        
                        return rules;
                    }

                    // Get class label
                    function getClassLabel(className) {
                        var grClass = new GlideRecord('sys_db_object');
                        if (grClass.get('name', className)) {
                            return (grClass.getDisplayValue('label') || className).toString();
                        }
                        return className;
                    }

                    // Check if rule matches the selected attribute
                    function checkAttributeMatch(rule, selectedAttribute) {
                        if (!selectedAttribute) {
                            return true; // No filter, all match
                        }
                        
                        if (rule.isGeneric) {
                            return true; // Generic rules match all attributes
                        }
                        
                        var attrs = rule.attributes.split(',');
                        for (var i = 0; i < attrs.length; i++) {
                            if (attrs[i].trim() === selectedAttribute.trim()) {
                                return true;
                            }
                        }
                        
                        return false;
                    }

                })(request, response);
            `,
        },
    ],
})