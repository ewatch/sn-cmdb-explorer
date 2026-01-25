# Reconciliation Rule Order


## Important Tables for evaluating the order of execution

1. Class Hierarchy depends on 'sys_db_object' and any table that extends by another 'sys_db_object' which is in the cmdb tree. The column "super_class" shows the parent table. The root of all CI classes is "cmdb_ci". There a multiple levels the tree / the inheritance can go to.

2. Reconciliation Rules

2.1 Dynamic Reconciliation Rules

Dynamic Reconciliation rules can be found in the table: "cmdb_dynamic_reconciliation_rules".
If dynamic reconcilation rules are executed in general depends on the system property "glide.identification_engine.multisource_enabled".

If a concrete dynamic reconciliation rule is executed depends on the following criteria:
- is the rule active (column: active)
- does it apply to the table name of CI class or a parent CI class (column: table_name)
- does the filter condition match on the CI class table (column: condition)
- is the attribute in the list of attributes (column: attributes)

2.2 Static Reconciliation rules

Static Reconciliation rules can be found in the table: "cmdb_reconciliation_definition".

If a concrete static reconciliation rule is executed depends on the following criteria:
- is the rule active (column: active)
- does it apply to the table name of CI class or a parent CI class (column: table_name)
- does the filter condition match on the CI class table (column: condition)
- is the attribute in the list of attributes (column: attributes)
    - if the column is empty it means that all attributes are matched by this
    - if there is another rule on that CI class with attributes listed this one will be executed before
- the order of priority from 1 to X where 1 has the highest priority (column: priority)


## Order of execution

In general the one can say it's always the most specific rule to the most generic rule.

What influences the order? 

1. Class Hierachy
    - Rules on a higher CI class are execute after rules on lower (more specific CI Class)
        - example: A static reconciliation rule defined on cmdb_ci_linux_server for the attribute name is execute before a static reconciliation rule defined on cmdb_ci_server for the attribute name
2. Looking at one CI class on a certain level there is also a specific order of execution
    1. dynamic reconciliation rules
    2. static reconciliation rules
        - specific reconciliation rules (which have attributes defined) by priority
        - generic reconciliation rules by priority
    3. derived dynamic and static reconciliation by the parent class with the same order mentioned in 1. and 2.
    