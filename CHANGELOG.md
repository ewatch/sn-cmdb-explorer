# Changelog

All notable changes to the CMDB Rule Explorer project will be documented in this file.

## [0.1.0] - 2025-10-01

### Added - Reconciliation Manager (Major Feature)

#### New UI Components
- **ReconciliationManager.tsx**: Complete rule analysis and management interface
- **Tab Navigation**: Switch between CMDB Explorer and Reconciliation Manager
- **Conflict Detection UI**: Red warning cards for rule conflicts
- **Precedence Visualization**: Color-coded badges (green/yellow/gray)
- **Attribute Lookup**: Input field for comma-separated attribute search
- **Hierarchy Display**: Visual representation of class inheritance chain

#### New API Endpoints
- **GET /reconciliation/analyze**: Analyze all reconciliation rules for a CI class
  - Builds complete hierarchy path
  - Collects rules from class and ancestors
  - Calculates effective rules using 3-tier precedence
  - Detects conflicts at same precedence level
  - Generates warnings for edge cases
  
- **POST /reconciliation/lookup**: Find reconciliation rules for specific attributes
  - Accepts array of attribute names
  - Returns effective rule per attribute
  - Lists alternative/overridden rules
  - Warns about uncovered attributes

#### Features
- ✅ Automatic conflict detection
- ✅ 3-tier precedence calculation (Attribute > Class > Priority)
- ✅ Visual precedence level indicators
- ✅ Direct vs inherited rule badges
- ✅ Active/inactive rule filtering
- ✅ Hierarchy path visualization
- ✅ Multi-attribute lookup support
- ✅ Responsive design for mobile/tablet
- ✅ Real-time search and analysis

#### Documentation
- **RECONCILIATION_MANAGER.md**: Comprehensive user guide
- **QUICK_START.md**: 3-minute getting started guide
- **PRECEDENCE_GUIDE.md**: Visual precedence decision tree
- **IMPLEMENTATION_SUMMARY.md**: Technical implementation details
- Updated **README.md** with new features

#### Styling
- Modern card-based layout
- Professional color scheme (indigo/green/yellow/red)
- Smooth transitions and hover effects
- Responsive breakpoints at 768px
- Accessible color contrasts
- Print-friendly table layouts

### Changed
- **app.tsx**: Refactored to support tab navigation
- **app.css**: Added tab navigation styles
- **package.json**: Updated version to 0.1.0
- **cmdb-rest-api.now.ts**: Extended with reconciliation endpoints

### Technical Improvements
- Efficient rule grouping by attribute
- Optimized hierarchy walks (max 20 levels)
- Client-side result caching
- Error handling and fallbacks
- TypeScript type safety throughout

## [0.0.2] - Previous Version

### Features
- CMDB hierarchy tree navigation
- Identification rule display
- Reconciliation rule display
- Search functionality
- Interactive tree expansion
- Rule details on click

### Components
- TreeNode component for hierarchy
- SearchBox for CI class search
- Basic rule display

## [0.0.1] - Initial Release

### Initial Features
- Basic CMDB Explorer
- REST API for hierarchy
- REST API for rules
- Simple tree view
- ServiceNow integration

---

## Upcoming Features

### Planned for v0.2.0
- [ ] Rule editing capabilities
- [ ] Export to CSV/JSON
- [ ] Bulk rule operations
- [ ] Rule change history
- [ ] Side-by-side comparison tool

### Planned for v0.3.0
- [ ] Rule templates
- [ ] Impact analysis
- [ ] Automated optimization suggestions
- [ ] Integration with Change Management
- [ ] Advanced filtering options

### Planned for v1.0.0
- [ ] Production-ready stability
- [ ] Performance optimizations
- [ ] Complete test coverage
- [ ] Multi-language support
- [ ] Advanced analytics

---

## Version History

| Version | Date       | Highlights                              |
|---------|------------|-----------------------------------------|
| 0.1.0   | 2025-10-01 | Reconciliation Manager, Conflict Detection |
| 0.0.2   | 2025-09-XX | Search functionality, Enhanced UI       |
| 0.0.1   | 2025-09-XX | Initial CMDB Explorer                   |

---

## Breaking Changes

### v0.1.0
- No breaking changes (backward compatible)
- New endpoints added, existing endpoints unchanged
- New tab UI preserves existing CMDB Explorer functionality

---

## Migration Guide

### Upgrading from 0.0.2 to 0.1.0

#### No Code Changes Required
The update is fully backward compatible. Simply:

1. Build the project: `npm run build`
2. Deploy to ServiceNow: `npm run deploy`
3. Access the new Reconciliation Manager tab

#### New Features Available
- Navigate to the Reconciliation Manager tab
- Use new API endpoints for advanced rule analysis
- Leverage conflict detection and precedence visualization

#### Optional: Update Custom Code
If you've extended the project:
- Import `ReconciliationManager` component if needed
- Use new API endpoints: `/reconciliation/analyze` and `/reconciliation/lookup`
- Reference precedence logic in `cmdb-rest-api.now.ts`

---

## Contributors

- Jan-Martin Frühwacht (@ewatch)

---

## License

MIT License - See [LICENSE](./LICENSE) file for details

---

## Support

For questions, issues, or feature requests:
1. Review documentation in the project root
2. Check TROUBLESHOOTING.md for common issues
3. Create an issue on GitHub (if applicable)
4. Contact the development team

---

**Last Updated**: October 1, 2025
