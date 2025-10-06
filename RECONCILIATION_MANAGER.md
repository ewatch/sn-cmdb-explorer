# Reconciliation Rule Manager

## Overview

The Reconciliation Rule Manager is a powerful tool for analyzing, managing, and understanding CMDB reconciliation rules across the class hierarchy. It provides conflict detection, precedence calculation, and attribute-based rule lookup.

## Features

### 1. **Conflict Detection & Analysis**
Automatically identifies conflicts between reconciliation rules at the same precedence level, helping you maintain clean and predictable rule configurations.

### 2. **Precedence Visualization**
Clear visual indicators showing which rules take precedence based on ServiceNow's three-tier precedence system:

1. **Specific Attribute Rules** > Apply to All Rules
2. **Direct Class Rules** > Inherited Rules  
3. **Higher Priority** > Lower Priority (within same level)

### 3. **Attribute Lookup**
Input one or multiple attributes (comma-separated) to instantly see:
- Which reconciliation rules cover those attributes
- The effective rule that will be applied
- Alternative rules that are overridden
- Warnings for attributes with no coverage

### 4. **Hierarchy Path Visualization**
See the complete inheritance path from `cmdb_ci` to your selected class, understanding where rules are inherited from.

## Usage

### Accessing the Tool

1. Navigate to: `/x_solidjs_example_cmdb_explorer.do`
2. Click on the **🔍 Reconciliation Manager** tab

### Analyzing a CI Class

1. **Select a CI Class**:
   - Use the search box to find your target CI class
   - Click on a search result to analyze it

2. **Review Analysis Results**:
   - **Hierarchy Path**: See the class inheritance chain
   - **Conflicts**: Red warnings for rules at the same precedence level
   - **Warnings**: Yellow notices for rules that may be overridden
   - **Effective Rules**: Green cards showing actual rules that will apply
   - **All Rules**: Complete table of all rules in the hierarchy

3. **Lookup Attributes**:
   - Scroll to "Lookup Rules by Attributes"
   - Enter attribute names separated by commas (e.g., `serial_number, name, ip_address`)
   - Click "Lookup Rules"
   - See which rules handle each attribute

## Understanding Precedence

### Rule Priority Levels

#### 🟢 **Highest Precedence (Level 1)**
- Specific attribute rule on direct class
- Example: `serial_number` rule defined directly on `cmdb_ci_computer`

#### 🟡 **Medium Precedence (Level 2-3)**
- Specific attribute rule on parent class (inherited)
- Apply to all rules on direct class
- Example: Inherited `serial_number` rule from `cmdb_ci_hardware`

#### ⚪ **Low Precedence (Level 3+)**
- Apply to all rules on parent class (inherited)
- Example: Generic `*` rule inherited from `cmdb_ci`

### Precedence Resolution Examples

#### Example 1: Specific vs. Apply to All
```
Class: cmdb_ci_computer
Rules:
  - Rule A: serial_number, Priority 100 (Direct)  ← WINS
  - Rule B: * (all), Priority 200 (Direct)
```
**Winner**: Rule A (specific attribute beats "apply to all")

#### Example 2: Direct vs. Inherited
```
Class: cmdb_ci_computer
Rules:
  - Rule A: serial_number, Priority 50 (Direct)  ← WINS
  - Rule B: serial_number, Priority 100 (Inherited from cmdb_ci)
```
**Winner**: Rule A (direct class beats inherited)

#### Example 3: Priority within Same Level
```
Class: cmdb_ci_computer
Rules:
  - Rule A: serial_number, Priority 100 (Direct)  ← WINS
  - Rule B: serial_number, Priority 50 (Direct)
```
**Winner**: Rule A (higher priority at same level)

## API Endpoints

### 1. Analyze Reconciliation Rules

**Endpoint**: `GET /api/x_solidjs_example/cmdb_explorer/reconciliation/analyze`

**Parameters**:
- `tableName` (required): CI class name to analyze

**Response**:
```json
{
  "className": "cmdb_ci_computer",
  "hierarchyPath": [...],
  "allRules": [...],
  "effectiveRules": [
    {
      "attribute": "serial_number",
      "rule": {...},
      "precedenceLevel": 1,
      "precedenceReason": "Direct class rule"
    }
  ],
  "conflicts": [...],
  "warnings": [...]
}
```

### 2. Lookup Rules by Attributes

**Endpoint**: `POST /api/x_solidjs_example/cmdb_explorer/reconciliation/lookup`

**Request Body**:
```json
{
  "tableName": "cmdb_ci_computer",
  "attributes": ["serial_number", "name", "ip_address"]
}
```

**Response**:
```json
{
  "className": "cmdb_ci_computer",
  "requestedAttributes": ["serial_number", "name", "ip_address"],
  "matchingRules": [
    {
      "attribute": "serial_number",
      "rules": [...],
      "effectiveRule": {...},
      "alternativeRules": [...]
    }
  ]
}
```

## Visual Indicators

### Badge Colors

- 🟢 **Green (Highest Precedence)**: This rule will be applied
- 🟡 **Yellow (Medium Precedence)**: Intermediate precedence level
- ⚪ **Gray (Low Precedence)**: Lowest precedence, likely overridden

### Status Indicators

- ✅ **Active**: Rule is currently active
- ❌ **Inactive**: Rule is disabled
- 🔴 **DIRECT**: Rule is defined directly on this class (not inherited)

### Warning Types

- ⚠️ **Conflicts**: Multiple rules at same precedence level
- ⚡ **Warnings**: Rules being overridden or edge cases

## Best Practices

### 1. Resolve Conflicts
If conflicts are detected:
- Adjust priorities to create clear precedence
- Consider consolidating similar rules
- Document the intended behavior

### 2. Use Specific Rules Wisely
- Specific attribute rules override "apply to all" rules
- Define specific rules only when necessary
- Use "apply to all" for default behavior

### 3. Understand Inheritance
- Review the hierarchy path before creating rules
- Check if parent classes already have suitable rules
- Avoid duplicating rules across hierarchy levels

### 4. Document Rule Intent
- Use descriptive rule names
- Set appropriate priorities (recommend: 100, 200, 300...)
- Leave gaps between priorities for future additions

## Troubleshooting

### No Rules Found
- Verify the class has reconciliation rules configured
- Check if parent classes have rules that should be inherited
- Ensure rules are active

### Unexpected Rule Application
- Use the Conflict Analyzer to understand precedence
- Check for "apply to all" rules that might be overridden
- Review priority values across the hierarchy

### Attribute Not Covered
- Use the Attribute Lookup to verify coverage
- Add specific rules if needed
- Consider using "apply to all" for default behavior

## Technical Details

### Rule Collection Algorithm

1. **Build Hierarchy Path**: Walk from target class to `cmdb_ci`
2. **Collect Rules**: Query `cmdb_reconciliation_definition` for each level
3. **Apply Precedence Logic**:
   - Group rules by attribute
   - Sort by precedence level (specific > all, direct > inherited)
   - Sort by priority within same level
4. **Detect Conflicts**: Flag rules at same precedence level
5. **Generate Warnings**: Identify edge cases and overrides

### Performance Considerations

- Hierarchy walks are limited to 20 levels (prevents infinite loops)
- Rules are cached per class during analysis
- Inactive rules are excluded from precedence calculation

## Future Enhancements

Potential improvements:
- Rule editing directly in the UI
- Bulk rule operations
- Rule templates for common patterns
- Export/import functionality
- Historical rule changes tracking
- Impact analysis for rule modifications

## Support

For issues or questions:
1. Check the TROUBLESHOOTING.md guide
2. Review ServiceNow CMDB documentation
3. Verify plugin installations (CMDB, Discovery)
4. Check system logs for detailed errors
