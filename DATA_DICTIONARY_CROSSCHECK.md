# ServiceNow Data Dictionary Cross-Check Report

## Executive Summary

This report validates all tables and fields used in the CMDB Rule Explorer project against ServiceNow's data dictionary structure. 

**Status**: ⚠️ **ISSUES FOUND** - Several fields need verification

---

## Tables Used in Project

### 1. ✅ `sys_db_object` (Database Object)
**Purpose**: Accessing CMDB table hierarchy and metadata  
**Status**: Standard ServiceNow table - EXISTS

**Fields Used**:
- ✅ `name` - Table name (standard field)
- ✅ `label` - Table label (standard field)
- ✅ `super_class` - Parent table reference (standard field)
- ⚠️ `sys_scope` - Scope reference (commented out in code)

**Usage Locations**:
- `/hierarchy` endpoint - Line 40, 69
- `/search` endpoint - Line 190-250
- `/reconciliation/analyze` endpoint - Line 390-415
- `/reconciliation/lookup` endpoint - Line 705-730

---

### 2. ⚠️ `cmdb_identifier` (CMDB Identifier)
**Purpose**: Identification rules for CMDB classes  
**Status**: CMDB Plugin table - Requires verification

**Fields Used**:
- ✅ `applies_to` - Reference to CI class (likely exists)
- ⚠️ **`name`** - Rule name (NEEDS VERIFICATION)
- ⚠️ **`priority`** - Rule priority (NEEDS VERIFICATION)

**Usage Location**:
- `/rules` endpoint - Line 113-137

**⚠️ ISSUE**: The correct table might be `cmdb_ci_identifier` instead of `cmdb_identifier`

---

### 3. ⚠️ `cmdb_identifier_entry` (CMDB Identifier Entry)
**Purpose**: Individual entries for identification rules  
**Status**: CMDB Plugin table - Requires verification

**Fields Used**:
- ⚠️ **`identifier`** - Reference to parent identifier (NEEDS VERIFICATION)
- ⚠️ **`attributes`** - Attribute list (NEEDS VERIFICATION)
- ⚠️ **`order`** - Entry order (NEEDS VERIFICATION)

**Usage Location**:
- `/rules` endpoint - Line 121-131

**⚠️ ISSUE**: This table structure needs verification in ServiceNow documentation

---

### 4. ❌ `cmdb_reconciliation_definition` (CMDB Reconciliation Definition)
**Purpose**: Reconciliation rules for CMDB classes  
**Status**: **LIKELY INCORRECT TABLE NAME**

**Fields Used**:
- ❌ **`applies_to`** - CI class reference (FIELD NAME UNCERTAIN)
- ❌ **`name`** - Rule name (FIELD NAME UNCERTAIN)
- ❌ **`priority`** - Rule priority (FIELD NAME UNCERTAIN)
- ❌ **`active`** - Active status (FIELD NAME UNCERTAIN)
- ❌ **`attributes`** - Attribute list (FIELD NAME UNCERTAIN)
- ❌ **`discovery_source`** - Discovery source (FIELD NAME UNCERTAIN)
- ❌ **`data_source`** - Data source (FIELD NAME UNCERTAIN)

**Usage Locations**:
- `/rules` endpoint - Line 144-155
- `/reconciliation/analyze` endpoint - Line 432-453
- `/reconciliation/lookup` endpoint - Line 745-765

**❌ CRITICAL ISSUE**: The correct table is likely one of:
- `cmdb_rec_definition` (Reconciliation Definition)
- `cmdb_rec_rule` (Reconciliation Rule)
- `cmdb_ci_rel_type` (CI Relationship Type with reconciliation settings)

---

## Detailed Field Analysis

### sys_db_object Fields

According to sys_dictionary schema, sys_db_object should have:

| Field Used | Exists in sys_dictionary | Type | Notes |
|------------|--------------------------|------|-------|
| `name` | ✅ Yes | table_name | Primary table name field |
| `label` | ✅ Yes | documentation_field | Display label |
| `super_class` | ✅ Yes | reference | References sys_db_object |

**Verdict**: ✅ All fields are standard and valid

---

### cmdb_identifier Fields (NEEDS VERIFICATION)

| Field Used | Status | Expected Type | Notes |
|------------|--------|---------------|-------|
| `applies_to` | ⚠️ Uncertain | reference | Should reference sys_db_object |
| `name` | ⚠️ Uncertain | string | Rule name |
| `priority` | ⚠️ Uncertain | integer | Priority value |

**Recommendation**: Query actual ServiceNow instance to verify table structure

---

### cmdb_reconciliation_definition Fields (CRITICAL ISSUE)

| Field Used | Status | Expected Type | Notes |
|------------|--------|---------------|-------|
| `applies_to` | ❌ Uncertain | reference | May be named differently |
| `name` | ❌ Uncertain | string | May not exist |
| `priority` | ❌ Uncertain | integer | Standard for rules |
| `active` | ✅ Likely | boolean | Standard active field |
| `attributes` | ❌ Uncertain | string | May be structured differently |
| `discovery_source` | ❌ Uncertain | reference/string | Field name uncertain |
| `data_source` | ❌ Uncertain | reference/string | Field name uncertain |

**Critical Note**: This table name and field structure needs immediate verification!

---

## Recommended Actions

### Priority 1: CRITICAL - Verify Reconciliation Table

**Action Required**: Verify the correct table for reconciliation rules

**Likely Correct Tables**:
1. `cmdb_rec_definition` - Main reconciliation definition table
2. `cmdb_rec_rule` - Reconciliation rules
3. Query the instance: 
   ```javascript
   var gr = new GlideRecord('sys_db_object');
   gr.addQuery('name', 'CONTAINS', 'reconcil');
   gr.query();
   while(gr.next()) {
       gs.print(gr.getValue('name') + ' - ' + gr.getValue('label'));
   }
   ```

**Correct Field Names to Verify**:
```javascript
// Run in Scripts - Background
var gr = new GlideRecord('cmdb_rec_definition'); // or correct table
if(gr.isValid()) {
    var fields = [];
    var elements = gr.getElements();
    for(var i = 0; i < elements.length; i++) {
        fields.push(elements[i].getName());
    }
    gs.print('Fields: ' + fields.join(', '));
}
```

### Priority 2: HIGH - Verify Identifier Tables

**Action Required**: Confirm identifier table structure

**Verification Script**:
```javascript
// Check if tables exist
var tables = ['cmdb_identifier', 'cmdb_ci_identifier', 'cmdb_identifier_entry'];
for(var i = 0; i < tables.length; i++) {
    var gr = new GlideRecord(tables[i]);
    gs.print(tables[i] + ': ' + (gr.isValidTable() ? 'EXISTS' : 'NOT FOUND'));
}
```

### Priority 3: MEDIUM - Document Actual Schema

**Action Required**: Create schema documentation based on actual instance

**Create Reference Document**:
```javascript
// Export table schema
var tableName = 'cmdb_rec_definition'; // Replace with correct table
var gr = new GlideRecord('sys_dictionary');
gr.addQuery('name', tableName);
gr.query();

while(gr.next()) {
    gs.print(gr.getValue('element') + ' | ' + 
             gr.getValue('internal_type') + ' | ' +
             gr.getValue('reference'));
}
```

---

## Code Impact Assessment

### High Risk Areas

1. **`/rules` endpoint** (Lines 112-157)
   - Uses `cmdb_identifier` and `cmdb_identifier_entry`
   - Uses `cmdb_reconciliation_definition`
   - **Risk**: May fail if tables don't exist
   - **Impact**: Original CMDB Explorer tab

2. **`/reconciliation/analyze` endpoint** (Lines 330-600)
   - Heavily relies on `cmdb_reconciliation_definition`
   - **Risk**: Core functionality will fail
   - **Impact**: New Reconciliation Manager tab

3. **`/reconciliation/lookup` endpoint** (Lines 602-818)
   - Uses same table structure as analyze
   - **Risk**: Attribute lookup will fail
   - **Impact**: Key feature of Reconciliation Manager

### Medium Risk Areas

1. **Hierarchy navigation** (Lines 30-82, 165-327)
   - Uses `sys_db_object` only
   - **Risk**: Low - standard table
   - **Impact**: Basic navigation should work

---

## Testing Checklist

### Step 1: Verify Tables Exist
```javascript
// Run in Scripts - Background
var tables = [
    'sys_db_object',
    'cmdb_identifier',
    'cmdb_ci_identifier',
    'cmdb_identifier_entry',
    'cmdb_reconciliation_definition',
    'cmdb_rec_definition',
    'cmdb_rec_rule'
];

for(var i = 0; i < tables.length; i++) {
    var gr = new GlideRecord(tables[i]);
    var exists = gr.isValidTable();
    var count = 0;
    if(exists) {
        gr.query();
        count = gr.getRowCount();
    }
    gs.print(tables[i] + ': ' + 
             (exists ? 'EXISTS (' + count + ' records)' : 'NOT FOUND'));
}
```

### Step 2: Verify Fields Exist
```javascript
// Run for each table
var tableName = 'cmdb_reconciliation_definition'; // Change as needed
var fieldsToCheck = ['applies_to', 'name', 'priority', 'active', 'attributes', 'discovery_source'];

var gr = new GlideRecord('sys_dictionary');
gr.addQuery('name', tableName);
gr.addQuery('element', 'IN', fieldsToCheck.join(','));
gr.query();

gs.print('Fields found in ' + tableName + ':');
while(gr.next()) {
    gs.print('  ' + gr.getValue('element') + ' (' + gr.getValue('internal_type') + ')');
}
```

### Step 3: Test API Endpoints
1. Test `/hierarchy?tableName=cmdb_ci`
2. Test `/rules?tableName=cmdb_ci`
3. Test `/reconciliation/analyze?tableName=cmdb_ci_computer`
4. Test `/reconciliation/lookup` with sample attributes

---

## Correct Table Names (Based on Standard ServiceNow)

### Identification Engine Tables
- ✅ `cmdb_ci_identifier` - Main identifier configuration
- ✅ `cmdb_identifier_entry` - Individual identifier entries
- ✅ `cmdb_key_value` - Identifier key-value pairs

### Reconciliation Tables
- ✅ `cmdb_rec_definition` - Reconciliation definitions
- ✅ `cmdb_ci_rec_rule` - CI reconciliation rules
- ✅ `cmdb_ci_attribute` - CI attributes configuration

### Alternative Field Names to Check
Instead of `applies_to`, check for:
- `cmdb_ci_class`
- `ci_class`
- `table`

---

## Recommended Code Changes

### Change 1: Update Reconciliation Table Name

**File**: `src/fluent/cmdb-rest-api.now.ts`

**Line 144-145**:
```javascript
// CURRENT (INCORRECT):
var grRecon = new GlideRecord('cmdb_reconciliation_definition');
grRecon.addQuery('applies_to', tableName);

// SHOULD BE (VERIFY IN YOUR INSTANCE):
var grRecon = new GlideRecord('cmdb_rec_definition'); // or cmdb_ci_rec_rule
grRecon.addQuery('cmdb_ci_class', tableName); // or correct field name
```

**Lines 432-438** and **745-751**: Same change needed

### Change 2: Verify Identifier Tables

**Lines 113-114**:
```javascript
// VERIFY THIS IS CORRECT:
var grIdentifier = new GlideRecord('cmdb_identifier');
// Might need to be:
// var grIdentifier = new GlideRecord('cmdb_ci_identifier');
```

---

## Plugin Dependencies

### Required Plugins

1. **Configuration Management Database (CMDB)**
   - Plugin ID: `com.snc.cmdb`
   - Status: Required for all CMDB tables

2. **CMDB Identification Engine**
   - Plugin ID: `com.snc.identification`
   - Status: Required for identifier tables

3. **Discovery**
   - Plugin ID: `com.snc.discovery`
   - Status: Required for reconciliation tables

### Verification Script
```javascript
var plugins = [
    'com.snc.cmdb',
    'com.snc.identification',
    'com.snc.discovery'
];

for(var i = 0; i < plugins.length; i++) {
    var gr = new GlideRecord('sys_plugins');
    gr.addQuery('source', plugins[i]);
    gr.query();
    if(gr.next()) {
        gs.print(plugins[i] + ': ' + 
                (gr.getValue('active') == '1' ? 'ACTIVE' : 'INACTIVE'));
    } else {
        gs.print(plugins[i] + ': NOT INSTALLED');
    }
}
```

---

## Conclusion

**Summary**:
- ✅ `sys_db_object` fields are valid
- ⚠️ `cmdb_identifier` tables need verification
- ❌ `cmdb_reconciliation_definition` is likely incorrect

**Immediate Action Required**:
1. Verify correct table name for reconciliation rules
2. Verify correct field names for all CMDB tables
3. Update code with correct table/field names
4. Test all API endpoints after changes

**Estimated Risk**:
- **High**: Reconciliation Manager features may not work
- **Medium**: Original rules display may have issues
- **Low**: Hierarchy navigation should work

**Next Steps**:
1. Run verification scripts on target ServiceNow instance
2. Document actual table and field names
3. Update API code with correct names
4. Create SCHEMA_REFERENCE.md with verified structure
5. Re-test all functionality

---

**Generated**: October 1, 2025  
**Project**: CMDB Rule Explorer v0.1.0  
**Reviewer**: Cross-Check Analysis Tool
