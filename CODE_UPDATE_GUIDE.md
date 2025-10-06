# Code Update Guide

## How to Update Code After Verification

Once you've run the VERIFICATION_SCRIPT.js and identified the correct table and field names, use this guide to update the code.

---

## Scenario 1: Reconciliation Table Name Correction

### If verification shows the correct table is `cmdb_rec_definition`:

**Find and replace in**: `src/fluent/cmdb-rest-api.now.ts`

```javascript
// FIND THIS (3 occurrences):
var grRecon = new GlideRecord('cmdb_reconciliation_definition');

// REPLACE WITH:
var grRecon = new GlideRecord('cmdb_rec_definition');
```

**Locations**:
- Line ~144 (rules endpoint)
- Line ~432 (analyze endpoint)
- Line ~745 (lookup endpoint)

---

## Scenario 2: Field Name Corrections

### If `applies_to` should be `cmdb_ci_class`:

**Find and replace in**: `src/fluent/cmdb-rest-api.now.ts`

```javascript
// FIND THIS (multiple occurrences):
grRecon.addQuery('applies_to', tableName);

// REPLACE WITH:
grRecon.addQuery('cmdb_ci_class', tableName);
```

Same replacement for identifier table:
```javascript
// FIND THIS:
grIdentifier.addQuery('applies_to', tableName);

// REPLACE WITH:
grIdentifier.addQuery('cmdb_ci_class', tableName);
```

---

## Scenario 3: Discovery Source Field

### If verification shows different field name:

Check the sample record output from verification script. If the field is named differently:

```javascript
// FIND THIS:
grRecon.getDisplayValue('discovery_source')

// REPLACE WITH (example):
grRecon.getDisplayValue('source')
// OR
grRecon.getDisplayValue('data_source')
```

---

## Scenario 4: Identifier Table Name

### If the correct table is `cmdb_ci_identifier`:

```javascript
// FIND THIS:
var grIdentifier = new GlideRecord('cmdb_identifier');

// REPLACE WITH:
var grIdentifier = new GlideRecord('cmdb_ci_identifier');
```

---

## Complete Update Checklist

Use this checklist after running verification:

### ✅ Step 1: Update Reconciliation Table
- [ ] Line ~144: Update table name in /rules endpoint
- [ ] Line ~432: Update table name in /reconciliation/analyze endpoint  
- [ ] Line ~745: Update table name in /reconciliation/lookup endpoint

### ✅ Step 2: Update Field Names
- [ ] Update `applies_to` queries (if needed)
- [ ] Update `discovery_source` field access (if needed)
- [ ] Update `data_source` field access (if needed)
- [ ] Update `attributes` field access (if needed)

### ✅ Step 3: Update Identifier Tables
- [ ] Line ~113: Update cmdb_identifier table name (if needed)
- [ ] Line ~114: Update applies_to field name (if needed)
- [ ] Line ~121: Update cmdb_identifier_entry table (if needed)

### ✅ Step 4: Rebuild and Deploy
- [ ] Run `npm run build`
- [ ] Run `npm run deploy`
- [ ] Clear browser cache

### ✅ Step 5: Test Endpoints
- [ ] Test /hierarchy endpoint
- [ ] Test /rules endpoint
- [ ] Test /search endpoint
- [ ] Test /reconciliation/analyze endpoint
- [ ] Test /reconciliation/lookup endpoint

---

## Example: Complete Update Based on Typical ServiceNow Installation

### Assuming verification found:
- Reconciliation table: `cmdb_rec_definition`
- Field name: `cmdb_ci_class` instead of `applies_to`
- Discovery source field: `source` instead of `discovery_source`

### Update 1: /rules endpoint (Line ~144-155)

**BEFORE**:
```javascript
var grRecon = new GlideRecord('cmdb_reconciliation_definition');
grRecon.addQuery('applies_to', tableName);
grRecon.query();

while (grRecon.next()) {
    rules.reconciliation.push({
        "name": grRecon.getDisplayValue('discovery_source') + " Rule" || "Reconciliation Rule",
        "priority": grRecon.getValue('priority'),
        "active": grRecon.getValue('active'),
        "attributes": grRecon.getValue('attributes')
    });
}
```

**AFTER**:
```javascript
var grRecon = new GlideRecord('cmdb_rec_definition');
grRecon.addQuery('cmdb_ci_class', tableName);
grRecon.query();

while (grRecon.next()) {
    rules.reconciliation.push({
        "name": grRecon.getDisplayValue('source') + " Rule" || "Reconciliation Rule",
        "priority": grRecon.getValue('priority'),
        "active": grRecon.getValue('active'),
        "attributes": grRecon.getValue('attributes')
    });
}
```

### Update 2: collectAllRules function (Line ~432-453)

**BEFORE**:
```javascript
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
```

**AFTER**:
```javascript
var grRecon = new GlideRecord('cmdb_rec_definition');
grRecon.addQuery('cmdb_ci_class', className);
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
        discoverySource: grRecon.getDisplayValue('source') || '',
        dataSource: grRecon.getDisplayValue('source') || ''
    });
}
```

---

## Using Multi-Replace for Efficiency

If you have multiple similar changes, you can use the multi_replace_string_in_file tool:

### Example template:

```json
{
  "replacements": [
    {
      "explanation": "Update reconciliation table name in /rules endpoint",
      "filePath": "/path/to/cmdb-rest-api.now.ts",
      "oldString": "var grRecon = new GlideRecord('cmdb_reconciliation_definition');\n                    grRecon.addQuery('applies_to', tableName);",
      "newString": "var grRecon = new GlideRecord('cmdb_rec_definition');\n                    grRecon.addQuery('cmdb_ci_class', tableName);"
    },
    {
      "explanation": "Update reconciliation table name in /analyze endpoint",
      "filePath": "/path/to/cmdb-rest-api.now.ts",
      "oldString": "var grRecon = new GlideRecord('cmdb_reconciliation_definition');\n                            grRecon.addQuery('applies_to', className);",
      "newString": "var grRecon = new GlideRecord('cmdb_rec_definition');\n                            grRecon.addQuery('cmdb_ci_class', className);"
    }
  ]
}
```

---

## Testing After Updates

### Test 1: Hierarchy Endpoint
```bash
curl "https://your-instance.service-now.com/api/x_solidjs_example/cmdb_explorer/hierarchy?tableName=cmdb_ci" \
  -u admin:password
```

**Expected**: List of child tables

### Test 2: Rules Endpoint
```bash
curl "https://your-instance.service-now.com/api/x_solidjs_example/cmdb_explorer/rules?tableName=cmdb_ci_computer" \
  -u admin:password
```

**Expected**: JSON with identification and reconciliation rules

### Test 3: Analyze Endpoint
```bash
curl "https://your-instance.service-now.com/api/x_solidjs_example/cmdb_explorer/reconciliation/analyze?tableName=cmdb_ci_computer" \
  -u admin:password
```

**Expected**: Analysis with conflicts, warnings, effective rules

### Test 4: Lookup Endpoint
```bash
curl -X POST "https://your-instance.service-now.com/api/x_solidjs_example/cmdb_explorer/reconciliation/lookup" \
  -H "Content-Type: application/json" \
  -u admin:password \
  -d '{"tableName":"cmdb_ci_computer","attributes":["serial_number","name"]}'
```

**Expected**: Matching rules for each attribute

---

## Common Issues After Update

### Issue 1: Empty Results
**Symptom**: Endpoints return empty arrays  
**Cause**: Field name still incorrect  
**Fix**: Re-run verification script, check field names in sample record

### Issue 2: Error 500
**Symptom**: Internal server error  
**Cause**: Table name invalid  
**Fix**: Check table name is spelled correctly, table exists

### Issue 3: Null Values
**Symptom**: Fields showing as null/empty  
**Cause**: Field name doesn't exist on table  
**Fix**: Check sample record structure, update field names

---

## Documentation Update

After successfully updating the code:

1. Create `SCHEMA_REFERENCE.md` documenting actual table structure
2. Update `TROUBLESHOOTING.md` with correct table names
3. Update `RECONCILIATION_MANAGER.md` if field names changed
4. Update `README.md` API documentation

---

## Rollback Plan

If updates cause issues:

1. **Git Rollback**:
   ```bash
   git checkout src/fluent/cmdb-rest-api.now.ts
   ```

2. **Manual Revert**: Copy the original code from git history

3. **Test Original**: Verify original code works (or fails as expected)

4. **Iterate**: Make smaller, incremental changes

---

## Need Help?

If you encounter issues:

1. Share the verification script output
2. Share any error messages from ServiceNow
3. Share the sample record structure
4. I can provide exact replacement code

---

**Remember**: Always test in a development instance first!

