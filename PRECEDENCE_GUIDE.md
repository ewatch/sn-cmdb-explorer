# Reconciliation Rule Precedence - Visual Guide

## Precedence Decision Tree

```
┌─────────────────────────────────────────────────────────────┐
│  START: Multiple Rules for Same Attribute or Class          │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼
         ┌───────────────────────────────────┐
         │ TIER 1: Attribute Specificity     │
         │                                   │
         │ Is there a SPECIFIC attribute     │
         │ rule (not "Apply to All")?       │
         └───────────┬───────────────────────┘
                     │
            ┌────────┴────────┐
            │                 │
          YES               NO
            │                 │
            ▼                 ▼
    ┌───────────────┐   ┌───────────────┐
    │ Specific      │   │ All rules are │
    │ attribute     │   │ "Apply to All"│
    │ rules WIN     │   └───────┬───────┘
    └───────┬───────┘           │
            │                   │
            │                   │
            └───────────┬───────┘
                        │
                        ▼
         ┌──────────────────────────────────┐
         │ TIER 2: Class Hierarchy          │
         │                                  │
         │ Is the rule defined DIRECTLY on │
         │ this class (not inherited)?     │
         └──────────┬───────────────────────┘
                    │
           ┌────────┴────────┐
           │                 │
         YES               NO
           │                 │
           ▼                 ▼
   ┌───────────────┐   ┌───────────────┐
   │ DIRECT class  │   │ Rule inherited│
   │ rule WINS     │   │ from parent   │
   └───────┬───────┘   └───────┬───────┘
           │                   │
           │                   │
           └───────────┬───────┘
                       │
                       ▼
         ┌─────────────────────────────────┐
         │ TIER 3: Priority Value          │
         │                                 │
         │ Compare priority numbers        │
         │ (Higher number = Higher priority)│
         └─────────────┬───────────────────┘
                       │
                       ▼
              ┌────────────────┐
              │ Rule with      │
              │ HIGHEST        │
              │ priority WINS  │
              └────────┬───────┘
                       │
                       ▼
         ┌─────────────────────────────────┐
         │ RESULT: Effective Rule          │
         └─────────────────────────────────┘
```

## Example Scenarios

### Scenario 1: Specific vs Apply to All

```
Class: cmdb_ci_computer

Rules:
┌─────────────────────────────────────────────────────────┐
│ Rule A: serial_number | Priority 50  | DIRECT          │ ← WINNER
│ Rule B: * (all attrs) | Priority 200 | DIRECT          │
└─────────────────────────────────────────────────────────┘

Decision Path:
1. TIER 1: Rule A is specific ✓  →  Rule A wins
   (Specific attribute beats "Apply to All")
```

### Scenario 2: Direct vs Inherited

```
Hierarchy: cmdb_ci → cmdb_ci_hardware → cmdb_ci_computer

Rules:
┌─────────────────────────────────────────────────────────┐
│ Rule A: serial_number | Priority 50  | cmdb_ci_computer│ ← WINNER
│ Rule B: serial_number | Priority 200 | cmdb_ci         │
└─────────────────────────────────────────────────────────┘

Decision Path:
1. TIER 1: Both are specific ✓  →  Continue
2. TIER 2: Rule A is direct ✓   →  Rule A wins
   (Direct class beats inherited)
```

### Scenario 3: Priority Comparison

```
Class: cmdb_ci_computer

Rules:
┌─────────────────────────────────────────────────────────┐
│ Rule A: serial_number | Priority 100 | DIRECT          │ ← WINNER
│ Rule B: serial_number | Priority 50  | DIRECT          │
└─────────────────────────────────────────────────────────┘

Decision Path:
1. TIER 1: Both are specific ✓     →  Continue
2. TIER 2: Both are direct ✓       →  Continue
3. TIER 3: Rule A has higher priority (100 > 50) →  Rule A wins
```

### Scenario 4: Complex Hierarchy

```
Hierarchy: cmdb_ci → cmdb_ci_hardware → cmdb_ci_computer

Rules:
┌─────────────────────────────────────────────────────────────┐
│ Rule A: serial_number | Priority 100 | cmdb_ci_computer    │ ← WINNER
│ Rule B: serial_number | Priority 200 | cmdb_ci_hardware    │
│ Rule C: * (all attrs) | Priority 300 | cmdb_ci_computer    │
│ Rule D: * (all attrs) | Priority 400 | cmdb_ci             │
└─────────────────────────────────────────────────────────────┘

Decision Path:
1. TIER 1: Rules A & B are specific for serial_number
          Rules C & D are "apply to all"
          →  Rules A & B compete, C & D eliminated
2. TIER 2: Rule A is direct, Rule B is inherited
          →  Rule A wins

Result: Rule A is the effective rule for serial_number
```

## Precedence Level Summary

```
┌────────────────────────────────────────────────────────────┐
│ LEVEL 1 (HIGHEST) - Specific + Direct + High Priority     │
│ • Specific attribute rule                                  │
│ • Defined directly on the class                           │
│ • Has highest priority number                             │
│                                                            │
│ Example: serial_number rule on cmdb_ci_computer (Prio 100)│
└────────────────────────────────────────────────────────────┘

┌────────────────────────────────────────────────────────────┐
│ LEVEL 2 (MEDIUM) - Mixed Precedence                       │
│ • Specific attribute + Inherited, OR                       │
│ • Apply to all + Direct                                    │
│                                                            │
│ Example: serial_number rule inherited from cmdb_ci        │
└────────────────────────────────────────────────────────────┘

┌────────────────────────────────────────────────────────────┐
│ LEVEL 3 (LOWEST) - Apply to All + Inherited               │
│ • Generic "apply to all" rule                              │
│ • Inherited from parent class                              │
│                                                            │
│ Example: * rule inherited from cmdb_ci                     │
└────────────────────────────────────────────────────────────┘
```

## Rule Evaluation Matrix

```
┌─────────────┬──────────┬──────────┬──────────┬──────────┐
│ Rule Type   │ Specific │ Specific │ Apply    │ Apply    │
│             │ + Direct │ + Inherit│ + Direct │ + Inherit│
├─────────────┼──────────┼──────────┼──────────┼──────────┤
│ Precedence  │    1     │    2     │    2     │    3     │
│ Level       │ (Highest)│ (Medium) │ (Medium) │ (Lowest) │
├─────────────┼──────────┼──────────┼──────────┼──────────┤
│ Badge Color │  🟢 Green│🟡 Yellow │🟡 Yellow │⚪ Gray   │
├─────────────┼──────────┼──────────┼──────────┼──────────┤
│ Typical Use │ Override │ Inherit  │ Default  │ Fallback │
│ Case        │ parent   │ specific │ for      │ for all  │
│             │ rule     │ logic    │ class    │ classes  │
└─────────────┴──────────┴──────────┴──────────┴──────────┘
```

## Visual Indicators in the UI

```
┌───────────────────────────────────────────────────────────┐
│ Effective Rule Card Example                               │
├───────────────────────────────────────────────────────────┤
│                                                            │
│  serial_number                    🟢 Highest Precedence   │
│  ─────────────────────────────────────────────────────── │
│                                                            │
│  Rule Name:  Computer Serial Rule                         │
│  Class:      Computer (cmdb_ci_computer) 🔴 DIRECT       │
│  Priority:   100                                          │
│  Reason:     Specific attribute rule                      │
│  Source:     Discovery                                    │
│                                                            │
└───────────────────────────────────────────────────────────┘

Legend:
🟢 = Highest precedence (Level 1)
🟡 = Medium precedence (Level 2-3)
⚪ = Low precedence (Level 3+)
🔴 = Direct rule (not inherited)
```

## Conflict Detection Example

```
┌───────────────────────────────────────────────────────────┐
│ ⚠️  Conflict Detected                                      │
├───────────────────────────────────────────────────────────┤
│                                                            │
│  Attribute: serial_number                                  │
│  Reason: Multiple rules at same precedence level          │
│                                                            │
│  Conflicting Rules:                                        │
│  ┌─────────────────────────────────────────────────────┐  │
│  │ Rule A: Discovery Serial Rule                       │  │
│  │ Class: Computer | Priority: 100                     │  │
│  └─────────────────────────────────────────────────────┘  │
│  ┌─────────────────────────────────────────────────────┐  │
│  │ Rule B: SCCM Serial Rule                            │  │
│  │ Class: Computer | Priority: 100                     │  │
│  └─────────────────────────────────────────────────────┘  │
│                                                            │
│  Recommendation: Adjust priorities to resolve conflict     │
│                                                            │
└───────────────────────────────────────────────────────────┘
```

## Attribute Lookup Flow

```
User Input: "serial_number, name, ip_address"
                     │
                     ▼
         ┌───────────────────────┐
         │ Split by comma        │
         │ Trim whitespace       │
         └───────────┬───────────┘
                     │
         ┌───────────┴────────────┬────────────┐
         ▼                        ▼            ▼
   serial_number               name       ip_address
         │                        │            │
         ▼                        ▼            ▼
   Find all rules          Find all rules  Find all rules
   for this attr           for this attr   for this attr
         │                        │            │
         ▼                        ▼            ▼
   Apply precedence        Apply precedence Apply precedence
   logic                   logic            logic
         │                        │            │
         ▼                        ▼            ▼
   ┌─────────────┐         ┌─────────────┐  ┌─────────────┐
   │ ✓ Rule A    │         │ ✓ Rule C    │  │ ⚠️  No rule │
   │   Prio: 100 │         │   Prio: 50  │  │   found     │
   │             │         │             │  │             │
   │ Alt: Rule B │         │ No alts     │  │             │
   └─────────────┘         └─────────────┘  └─────────────┘
```

## Key Takeaways

1. **Specific beats Generic**: Attribute-specific rules always win over "apply to all"
2. **Direct beats Inherited**: Rules on the class itself beat parent class rules
3. **Priority matters last**: Only used when rules are equal in specificity and directness
4. **Inactive rules don't count**: Only active rules participate in precedence
5. **Conflicts are bad**: Multiple rules at same level = unpredictable behavior

---

**Use this guide when analyzing rules in the Reconciliation Manager!**
