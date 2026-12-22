# Service Level Agreement (SLA)

**Status:** Draft / Informational
**Applies to:** Hosted / managed deployments of the indexer, analytics service, and webhook service
**Last reviewed:** _to be filled in at first quarterly review_
**Next review due:** Quarterly (see [Review cadence](#review-cadence))

---

## 1. Scope

This document describes the reliability expectations for **hosted / managed** deployments of the following components:

| Component | Description |
| --- | --- |
| **Indexer** | Blockchain event ingestion and indexing service |
| **Analytics service** | Query and aggregation API over indexed data |
| **Webhook service** | Outbound event delivery to integrator endpoints |

### 1.1 Self-hosted deployments

> **Self-hosted deployments are explicitly out of scope for this SLA.**

If you run the indexer, analytics service, or webhook service on your own infrastructure (see the [Deployment Guide](./DEPLOYMENT.md)), **no uptime, latency, support response, or data retention commitment is made** by the maintainers. Self-hosted operators are responsible for their own:

- Availability and capacity planning
- Monitoring, alerting, and incident response
- Backups, disaster recovery, and data retention
- Security patching and upgrades

The project provides documentation, best-practice guidance, and community support for self-hosted deployments, but these are offered on a **best-effort** basis with no guarantees.

### 1.2 Hosted / managed offering

> **Note:** A hosted / managed offering is **not currently generally available**. This section defines the targets that will apply once such an offering exists, and serves as the baseline for any pilot or early-access program.

Where a hosted / managed offering is provided, the commitments in Sections 2–5 apply. Individual customers may have a separate written agreement that supersedes this document.

---

## 2. Target uptime

| Service | Monthly uptime target | Measurement |
| --- | --- | --- |
| Indexer | **99.5%** | Successful ingestion of canonical chain events, measured at the ingestion API |
| Analytics service | **99.5%** | Successful HTTP responses (non-5xx) on read endpoints |
| Webhook service | **99.5%** | Successful delivery attempts to healthy subscriber endpoints |

### 2.1 How uptime is calculated

Monthly uptime is calculated as:

```
uptime % = (total minutes in month - minutes of unavailability) / total minutes in month × 100
```

**Excluded from unavailability:**

- Scheduled maintenance performed within the [maintenance windows](#3-maintenance-windows) and announced at least 72 hours in advance
- Failures of upstream dependencies outside our control (e.g. RPC provider outages, chain reorganizations, subscriber endpoint failures)
- Customer-caused issues (misconfiguration, exhausted quotas, invalid credentials)
- Force majeure events

### 2.2 Error budget

The 99.5% target corresponds to approximately **3 hours 39 minutes** of unavailability per 30-day month. This error budget is used to prioritize reliability work over new features when it is being consumed quickly.

---

## 3. Maintenance windows

| Type | Window | Notice |
| --- | --- | --- |
| **Routine maintenance** | Tuesdays and Thursdays, 02:00–04:00 UTC | At least **72 hours** in advance via status page and email |
| **Emergency maintenance** | Any time | As much notice as possible; announced on the status page |
| **Major upgrades** | Announced per release | At least **7 days** in advance |

- Routine maintenance is expected to be **non-disruptive** where possible (rolling deploys, blue/green cutovers).
- If a maintenance window is expected to cause downtime, the expected duration will be stated in the announcement.
- Maintenance windows may be rescheduled; changes will be communicated through the same channels.

---

## 4. Incident response

### 4.1 Severity levels and response targets

| Severity | Definition | Initial response | Status update cadence |
| --- | --- | --- | --- |
| **SEV-1** | Complete outage of a service, or data loss/corruption | **30 minutes** (24×7) | Every 30 minutes |
| **SEV-2** | Significant degradation (e.g. elevated error rates, delayed indexing, webhook backlog) | **2 hours** (business hours) | Every 2 hours |
| **SEV-3** | Minor degradation or single-customer impact | **1 business day** | Daily |
| **SEV-4** | Cosmetic issues, questions, feature requests | **3 business days** | As needed |

**Business hours** are Monday–Friday, 09:00–17:00 UTC, excluding public holidays.

### 4.2 Communication

- Incidents are published on the **status page** with a timestamped timeline.
- A **post-incident review** is published for all SEV-1 and SEV-2 incidents within **5 business days**, including root cause, impact, and corrective actions.
- Customers can subscribe to status page notifications for the services they depend on.

### 4.3 Support channels

- **Status page:** incident notifications and current service health
- **Issue tracker:** bug reports and feature requests (see the main README for the repository link)
- **Security issues:** reported privately per the project's security policy — do not file public issues

---

## 5. Data retention

| Data | Retention | Notes |
| --- | --- | --- |
| Indexed chain data | **Indefinite** while the service is active | Retained for the lifetime of the deployment |
| Analytics query results / caches | **7 days** | Ephemeral; recomputed on demand |
| Webhook delivery logs | **30 days** | Includes payload metadata and delivery attempts |
| Webhook payload bodies | **7 days** | Retained for retry and debugging |
| Service access logs | **30 days** | Anonymized where feasible |
| Incident and status history | **12 months** | Publicly visible on the status page |

### 5.1 Backups

- Backups of indexed data are taken **daily** and retained for **30 days**.
- Backups are encrypted at rest and in transit.
- Restore drills are performed at least **quarterly**.

### 5.2 Deletion on termination

On termination of a hosted deployment, customer-specific data (webhook subscriptions, delivery logs, credentials) is deleted within **30 days**, unless a longer period is required by law or a separate agreement.

---

## 6. What this SLA does not cover

- Self-hosted deployments (see [Section 1.1](#11-self-hosted-deployments))
- Third-party services and upstream RPC providers
- Customer applications, endpoints, or infrastructure
- Latency guarantees beyond the uptime targets above (latency SLOs may be added in a future revision)
- Data accuracy beyond the guarantees documented in the project's main documentation

---

## 7. Review cadence

> **These SLA targets are reviewed and updated quarterly.**

- Reviews are conducted by the maintainers at the start of each calendar quarter.
- Each review considers: actual measured uptime against targets, incident history, error budget consumption, and feedback from integrators.
- Changes to targets, maintenance windows, or response times are announced at least **30 days** before taking effect.
- The **Last reviewed** and **Next review due** fields at the top of this document are updated at each review.

---

## 8. Related documentation

- [Deployment Guide](./DEPLOYMENT.md) — self-hosted and hosted deployment instructions
- [Main README](../README.md) — project overview and support channels

---

_This document is informational and does not constitute a legally binding contract unless incorporated into a separate written agreement._