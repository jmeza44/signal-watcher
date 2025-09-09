# Signal Watcher Database Schema

## Overview

The Signal Watcher database schema is designed to support a security monitoring application that tracks events against predefined watch terms and enriches them using AI.

## Schema Design

### Core Entities

#### WatchList

- **Purpose**: Groups related monitoring terms together
- **Key Fields**:
  - `id`: Unique identifier (CUID)
  - `name`: Human-readable name for the watch list
  - `description`: Optional description
  - `isActive`: Soft delete flag

#### WatchTerm

- **Purpose**: Individual terms to monitor (keywords, domains, brands, etc.)
- **Key Fields**:
  - `term`: The actual term to watch
  - `termType`: Categorizes the type of term (KEYWORD, DOMAIN, EMAIL, BRAND, REGEX)
  - `isActive`: Allows disabling terms without deletion

#### Event

- **Purpose**: Represents detected security events that match watch terms
- **Key Fields**:
  - `correlationId`: Unique ID for traceability across systems
  - `source`: Where the event originated from
  - `rawData`: JSON field storing original event data
  - `severity`: AI-classified severity (LOW, MEDIUM, HIGH, CRITICAL)
  - `status`: Processing status (PENDING, PROCESSING, PROCESSED, REVIEWED, ARCHIVED)
  - `aiSummary`: AI-generated summary
  - `aiClassification`: AI reasoning for classification
  - `aiRecommendation`: AI-suggested next action

#### EventTermMatch

- **Purpose**: Many-to-many relationship tracking which terms matched which events
- **Key Fields**:
  - `matchType`: How the match was detected (exact, partial, regex, etc.)

#### AIProcessingLog

- **Purpose**: Audit trail for AI processing requests
- **Key Fields**:
  - `provider`: AI service used (openai, azure, mock)
  - `model`: Specific model used
  - `prompt`: Full prompt sent to AI
  - `response`: AI response
  - `tokensUsed`: For cost tracking
  - `processingTime`: Performance monitoring

## Design Decisions

### 1. CUID vs UUID

- **Decision**: Use CUID for primary keys
- **Reasoning**: More readable, collision-resistant, and includes timestamp information

### 2. Correlation IDs

- **Decision**: Add correlation IDs to events and AI logs
- **Reasoning**: Essential for distributed tracing and debugging

### 3. Soft Deletes

- **Decision**: Use `isActive` flags instead of hard deletes
- **Reasoning**: Preserves audit trail and allows recovery

### 4. JSON Storage for Raw Data

- **Decision**: Store original event data as JSON
- **Reasoning**: Flexible schema for various event sources

### 5. Separate AI Logs Table

- **Decision**: Track AI processing separately from events
- **Reasoning**: Enables detailed AI usage analytics and debugging

## Indexes

Strategic indexes are placed on:

- Foreign keys for join performance
- Frequently queried fields (severity, status, createdAt)
- Correlation IDs for tracing
- Terms for fast lookups

## Migration Strategy

1. **Initial Migration**: Create all tables and relationships
2. **Future Migrations**: Add new fields as needed, avoiding breaking changes
3. **Data Migration**: Include seed data for common term types

## Usage Examples

### Creating a Watch List

```sql
INSERT INTO watch_lists (id, name, description) 
VALUES ('cuid123', 'Brand Monitoring', 'Monitor brand mentions and typosquatting');
```

### Adding Terms

```sql
INSERT INTO watch_terms (id, term, term_type, watch_list_id) 
VALUES 
  ('cuid124', 'example.com', 'DOMAIN', 'cuid123'),
  ('cuid125', 'Example Corp', 'BRAND', 'cuid123');
```

### Creating Events

```sql
INSERT INTO events (id, title, description, source, correlation_id, watch_list_id)
VALUES ('cuid126', 'Suspicious Domain Detected', 'New domain similar to monitored brand', 'domain_monitor', 'trace-123', 'cuid123');
```

## Security Considerations

1. **No sensitive data in logs**: AI logs contain prompts but no user secrets
2. **Correlation IDs**: Enable tracing without exposing internal IDs
3. **Audit trail**: All changes are timestamped and traceable
4. **Flexible permissions**: Schema supports role-based access (to be implemented in application layer)

## Performance Considerations

1. **Indexes**: Strategically placed for common query patterns
2. **Partitioning**: Consider partitioning events table by date for large datasets
3. **Archival**: Status field enables moving old events to cold storage
4. **JSON querying**: PostgreSQL's JSON operators enable efficient querying of raw data

## Future Enhancements

1. **User Management**: Add user authentication and authorization tables
2. **Notifications**: Add notification preferences and delivery logs
3. **Integrations**: Add tables for external service configurations
4. **Analytics**: Add aggregation tables for dashboards
