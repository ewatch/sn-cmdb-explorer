# Quick Start Guide - Reconciliation Manager

## 🚀 Getting Started in 3 Minutes

### Step 1: Build & Deploy
```bash
# Install dependencies (if not already done)
npm install

# Build the project
npm run build

# Deploy to ServiceNow
npm run deploy
```

### Step 2: Access the Tool
1. Open your browser
2. Navigate to: `https://your-instance.service-now.com/x_solidjs_example_cmdb_explorer.do`
3. Click the **🔍 Reconciliation Manager** tab

### Step 3: Analyze Your First CI Class

#### Option A: Search and Select
```
1. Type "computer" in the search box
2. Click on "Computer (cmdb_ci_computer)" from results
3. Wait for analysis to complete
4. Review the results!
```

#### Option B: Try a Different Class
```
1. Search for "server" or "network"
2. Select any CMDB class
3. Explore the hierarchy and rules
```

## 📊 What You'll See

### 1. Hierarchy Path
Shows the inheritance chain from `cmdb_ci` to your selected class
```
Configuration Item → Hardware → Computer
```

### 2. Conflicts (if any)
Red warning boxes showing rules that conflict
```
⚠️ Conflicts Detected
Attribute: serial_number
Multiple rules at same precedence level
```

### 3. Effective Rules
Green cards showing which rules will actually be applied
```
✅ serial_number
   Priority: 100
   Source: Computer (DIRECT)
   Reason: Specific attribute rule
```

### 4. All Rules Table
Complete list of every rule in the hierarchy

## 🔍 Try the Attribute Lookup

### Step 1: Select a Class
Make sure you have a CI class selected

### Step 2: Enter Attributes
In the "Lookup Rules by Attributes" section:
```
serial_number, name, ip_address
```

### Step 3: Click "Lookup Rules"

### Step 4: Review Results
- ✓ **Effective Rule**: The rule that will be applied
- **Alternative Rules**: Other rules that are overridden
- ⚠️ **Warnings**: If any attribute has no coverage

## 🎯 Common Use Cases

### Use Case 1: Find Conflicts
**Goal**: Identify rules that might cause issues
```
1. Select your CI class
2. Look for the red "⚠️ Conflicts Detected" section
3. Review conflicting rules
4. Adjust priorities in ServiceNow to resolve
```

### Use Case 2: Verify Attribute Coverage
**Goal**: Check if specific attributes have reconciliation rules
```
1. Select your CI class
2. Scroll to "Lookup Rules by Attributes"
3. Enter: serial_number, asset_tag, name
4. Click "Lookup Rules"
5. Check each attribute has an effective rule
```

### Use Case 3: Understand Rule Inheritance
**Goal**: See where rules come from
```
1. Select a child class (e.g., cmdb_ci_linux_server)
2. Look at "All Rules" table
3. Notice rules marked with "DIRECT" vs inherited
4. Check the hierarchy path to understand inheritance
```

### Use Case 4: Compare Rules Across Classes
**Goal**: Compare rules between parent and child
```
1. Analyze parent class (e.g., cmdb_ci_hardware)
2. Note the effective rules
3. Switch to child class (e.g., cmdb_ci_computer)
4. Compare effective rules
5. See which rules are inherited vs overridden
```

## 💡 Pro Tips

### Tip 1: Use Precedence Badges
- 🟢 **Green** = Highest precedence (will be applied)
- 🟡 **Yellow** = Medium precedence
- ⚪ **Gray** = Low precedence (likely overridden)

### Tip 2: Look for the DIRECT Badge
- 🔴 **DIRECT** = Rule defined on this class specifically
- No badge = Inherited from parent class

### Tip 3: Check Inactive Rules
- Inactive rules show faded in the "All Rules" table
- They don't affect precedence calculation

### Tip 4: Use Comma-Separated Attributes
```
✅ Good: serial_number, name, ip_address
❌ Bad: serial_number name ip_address
```

## 🔧 Troubleshooting Quick Fixes

### Problem: No Rules Found
**Solution**: 
- Verify class has reconciliation rules in ServiceNow
- Check parent classes for inherited rules
- Ensure rules are active

### Problem: Can't Find My Class
**Solution**:
- Type at least 2 characters in search
- Try searching by label instead of technical name
- Ensure it's a CMDB class (extends from cmdb_ci)

### Problem: Analysis Takes Too Long
**Solution**:
- Check your instance performance
- Try a class closer to root (fewer levels)
- Refresh the page and try again

## 📚 Learn More

- **Full Documentation**: [RECONCILIATION_MANAGER.md](./RECONCILIATION_MANAGER.md)
- **Troubleshooting**: [TROUBLESHOOTING.md](./TROUBLESHOOTING.md)
- **Implementation Details**: [IMPLEMENTATION_SUMMARY.md](./IMPLEMENTATION_SUMMARY.md)

## 🎓 Example Walkthrough

Let's analyze `cmdb_ci_computer`:

1. **Search**: Type "computer"
2. **Select**: Click "Computer (cmdb_ci_computer)"
3. **Observe**:
   - Hierarchy: `cmdb_ci → cmdb_ci_hardware → cmdb_ci_computer`
   - Effective Rules: Shows top-priority rules
   - Conflicts: None (hopefully!)
   - All Rules: 5-10 rules from hierarchy

4. **Lookup**: Enter "serial_number"
5. **Result**:
   ```
   ✓ Effective Rule: Computer Serial Rule
   Priority: 100 | Direct class rule
   
   Alternative Rules:
   - Hardware Serial Rule (Priority: 50, Inherited)
   ```

## ✅ Next Steps

After mastering the basics:
1. Explore different CI classes
2. Compare parent and child classes
3. Identify and resolve conflicts
4. Document your reconciliation strategy
5. Share findings with your team

## 🆘 Need Help?

1. Check the **Warnings** section for guidance
2. Review the **Hierarchy Path** to understand inheritance
3. Use **Attribute Lookup** to verify coverage
4. Consult [RECONCILIATION_MANAGER.md](./RECONCILIATION_MANAGER.md) for details

---

**Ready to go? Start analyzing your CMDB reconciliation rules! 🚀**
