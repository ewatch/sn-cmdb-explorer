# CMDB Explorer - Troubleshooting Guide

## Common Table Issues

### Problem: CMDB Rule Tables Not Found

**Correct Table Names:**
- **Identification Rules**: `ci_identifier`
- **Reconciliation Rules**: `cmdb_reconciliation_definition` and `cmdb_dynamic_reconciliation_definition`

**Solutions:**
1. **Check Plugin Activation**: Ensure CMDB plugins are activated
   - Navigate to `System Definition > Plugins`
   - Search for "Configuration Management"
   - Activate required CMDB plugins

2. **Verify Table Access**: Check if you have read access to these tables
   - `ci_identifier` - Contains identification rules for CMDB classes
   - `cmdb_reconciliation_definition` - Contains static reconciliation rules
   - `cmdb_dynamic_reconciliation_definition` - Contains dynamic reconciliation rules

### Problem: No Rules Found for Table

**Common Causes:**
1. **Incorrect Field Names**: Check if the query fields match your ServiceNow version
2. **Missing Rules**: Some CMDB classes may not have configured rules
3. **Permission Issues**: User may not have access to rule tables

## ServiceNow Version Compatibility

### Tables by Version

| Table | Version | Plugin Required |
|-------|---------|----------------|
| `sys_db_object` | All | Core |
| `ci_identifier` | Kingston+ | CMDB Identification |
| `cmdb_reconciliation_definition` | Madrid+ | CMDB & Discovery |
| `cmdb_dynamic_reconciliation_definition` | New York+ | CMDB & Discovery |

## API Testing

### Test Hierarchy API
```bash
curl -u admin:password \
  "https://instance.service-now.com/api/x_solidjs_example/cmdb_explorer/hierarchy?tableName=cmdb_ci" \
  -H "Accept: application/json"
```

### Test Rules API  
```bash
curl -u admin:password \
  "https://instance.service-now.com/api/x_solidjs_example/cmdb_explorer/rules?tableName=cmdb_ci" \
  -H "Accept: application/json"
```

## Debugging Steps

1. **Check System Logs**
   - Navigate to `System Logs > System Log > All`
   - Filter by Source: "CMDB Explorer"

2. **Verify Table Access**
   ```javascript
   // Run in Scripts - Background
   var gr = new GlideRecord('cmdb_identifier');
   gs.print("Table exists: " + gr.isValidTable());
   ```

3. **Check CMDB Rule Data**
   ```javascript
   // Verify CI identifier data exists
   var gr = new GlideRecord('ci_identifier');
   gr.setLimit(5);
   gr.query();
   gs.print("CI identifier records found: " + gr.getRowCount());
   
   // Check reconciliation definitions
   var gr2 = new GlideRecord('cmdb_reconciliation_definition');
   gr2.setLimit(5);
   gr2.query();
   gs.print("Reconciliation definition records found: " + gr2.getRowCount());
   ```

## Instance Configuration

### Required Roles
- `admin` or `itil_admin`
- `web_service_admin` (for REST API)
- `cmdb_query_builder` (for CMDB access)

### Required Plugins
- **Configuration Management Database (CMDB)** (`com.snc.cmdb`)
- **Discovery** (`com.snc.discovery`) - for reconciliation
- **CMDB Identification Engine** - for identification rules

## Manual Table Queries

If automated fallbacks fail, you can manually query these tables:

### Alternative Identification Sources
```javascript
// Method 1: CI Identifier table
var gr = new GlideRecord('ci_identifier');
gr.addQuery('cmdb_ci_class', tableName);
gr.query();

// Method 2: Legacy approach
var gr2 = new GlideRecord('cmdb_identifier');  
gr2.addQuery('applies_to', tableName);
gr2.query();
```

### Alternative Reconciliation Sources
```javascript
// Method 1: Static Reconciliation Definitions
var gr = new GlideRecord('cmdb_reconciliation_definition');
gr.addQuery('cmdb_ci_class', tableName);
gr.query();

// Method 2: Dynamic Reconciliation Definitions
var gr2 = new GlideRecord('cmdb_dynamic_reconciliation_definition');
gr2.addQuery('cmdb_ci_class', tableName);
gr2.query();

// Method 3: Legacy Discovery Status
var gr3 = new GlideRecord('discovery_status');
gr3.addQuery('cmdb_ci_class', tableName);
gr3.query();
```

## Contact Support

If issues persist:
1. Check ServiceNow version compatibility
2. Verify plugin installations
3. Review system logs for detailed errors
4. Contact ServiceNow support with specific error messages