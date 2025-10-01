# Deployment Guide

## Prerequisites

1. ServiceNow instance with CMDB tables
2. Now SDK installed and configured
3. Appropriate permissions for REST API and UI Page creation

## Setup Steps

### 1. Authentication
```bash
# Set up ServiceNow credentials
now-sdk auth --add <credential-alias> --url <instance-url> --username <username> --password <password>

# Set default credential
now-sdk auth --use <credential-alias>
```

### 2. Build and Deploy
```bash
# Generate dependencies  
npm run types

# Build the project
npm run build

# Deploy to ServiceNow
npm run deploy
```

### 3. Access the Application
- Navigate to: `https://<your-instance>.service-now.com/x_solidjs_example_cmdb_explorer.do`

## Testing the APIs

### Test Hierarchy API
```bash
curl "https://<instance>/api/x_cmdb_prototype_cmdb_explorer/hierarchy?tableName=cmdb_ci"
```

### Test Rules API  
```bash
curl "https://<instance>/api/x_cmdb_prototype_cmdb_explorer/rules?tableName=cmdb_ci_computer"
```

## Troubleshooting

### Common Issues
1. **403 Errors**: Check user permissions for REST API access
2. **No Data**: Ensure CMDB tables contain data
3. **Build Errors**: Run `npm install` to ensure dependencies

### ServiceNow Permissions Required
- `sys_rest_service.read`
- `sys_rest_service.write`
- `ui_page.read`
- `ui_page.write`
- `cmdb_identifier.read`
- `cmdb_reconciliation_rule.read`
- `sys_db_object.read`