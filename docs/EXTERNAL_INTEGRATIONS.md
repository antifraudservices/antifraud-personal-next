# External integration status and sandbox access

Status reviewed **25 December 2026**. The current Personal source contains a
white-label workspace and profile configuration. It has no executable workflow
for personal invoice ingestion, scoped invoice sharing or delivery to an
authenticated external accounting client. The
[Personal use cases](../USE_CASES.md) describe the expected journey. No named
provider has passed the Personal invoice read or revocation test.

| Planned surface | Personal acceptance | Provider registration |
| --- | --- | --- |
| Accounting packages | An employee of the exact authorized firm reads a newly linked personal invoice and can obtain the PDF only with the file grant. | [QuickBooks Online sandbox](https://static.developer.intuit.com/output_html/qbo/docs/develop/sandboxes/manage-your-sandboxes.html), [Xero demo company](https://developer.xero.com/documentation/development-accounts/), [Sage Accounting developer app](https://developer.sage.com/accounting/docs/v1.0.0/guides/quick-start/create-an-app), [Sage Intacct non-production setup](https://developer.sage.com/intacct/docs/1/sage-intacct-rest-api/get-started/quick-start?tab=RegisterType). |
| Customer management applications | A test application can render only the authorized document fields for the mapped person or company; another customer record cannot reuse the grant. | [HubSpot developer test accounts](https://developers.hubspot.com/docs/getting-started/account-types), [Zoho test integration](https://help.zoho.com/portal/en/kb/crm/data-administration/sandbox/articles/finance-integration-support-in-crm-sandbox). |
| Veterinary workflows | The individual receives or shares commercial material through Antifraud. An authorized clinic can consult the specifically granted material. PetChain remains the personal animal health view. | [Provet API and sandbox request](https://developers.provet.com/api-access-and-sandbox-form/), [ezyVet partner application](https://www.ezyvet.com/become-a-partner). |
| Self-hosted accounting | A local test instance with distinct staff roles can act as a real external client for the Personal grant and withdrawal journey. | [ERPNext installation](https://docs.frappe.io/framework-git/getting-started/installation). |

The [shared provider directory in Antifraud Professional](https://github.com/antifraudservices/antifraud-professional-nextjs/blob/main/docs/EXTERNAL_INTEGRATIONS.md)
contains the complete enrollment steps and provider prerequisites for Canada and
the United States. It distinguishes Sage Business Cloud Accounting, which uses
an eligible test business, from Sage Intacct, which uses a separately
provisioned non-production company.

Start with an individual and a synthetic accounting firm in a test company.
Prove download access and revocation as separate actions. Report vendor
sandbox, Antifraud local acceptance and Test Network evidence independently.

The [shared document and invoice acceptance register](https://github.com/antifraudservices/antifraud-gw-node-ts/blob/main/docs/DOCUMENT_PRODUCT_ACCEPTANCE.md)
tracks the parallel product journeys, offline Expo acceptance and the OWASP
security requirements.

## Shared local ERPNext evidence on 26 December 2026

The shared Gateway and a real local ERPNext instance demonstrated exact
original retrieval, a private accounting attachment and withdrawal using
the same connection. That run used a synthetic farm as the source. The
Personal gate requires the individual source, its own authorized index
entry, the intended recipient and the normal portal workflow. Repeat the
denial and withdrawal tests with that exact authority and index.

The company pilot also read a structured UBL XML original and used its
amounts to prepare the ERPNext draft. Reuse of the shared SDK in Personal
still requires the authenticated individual index and real recipient
authorization.

The shared Gateway also tested a provider-hosted XML original using
an approved provider connection. Personal still needs an authenticated
individual index and its own enabled provider connection to repeat this
journey from the app.

## Reuse with Connect Health and SOS Gateway

Use the same neutral Connect Health Personal and Professional flows through
their owning shared components and SDKs wherever the actor, grant, lifecycle
and operation have the same meaning. The common flow covers account connection,
exact recipient and scope selection, authoritative readback, audit and
withdrawal. Professional also reuses trusted client, organization and active
employee role resolution. White-label configuration selects the presentation
and domain vocabulary. Reuse an existing shared implementation instead of
copying the portal's local code. A capability that currently lives in only one
portal needs an ownership review before it is extracted for both consumers.

Antifraud and SOS Gateway should share equivalent neutral authorization,
tenant routing, protected storage, document integrity, auditable receipts and
revocation behavior through the owning libraries where the boundaries match.
Antifraud keeps its commercial document model and sector-specific policy.
The clinical FHIR representation belongs at the health exchange boundary.

For healthcare billing, a compatible electronic health record may send a FHIR
`Invoice` or make it available for authorized retrieval. Where the source
provides a PDF or structured invoice file, a FHIR `DocumentReference` can carry
or reference it. Use the source profile's identifiers or bundle to correlate
the resources. A compatible exchange can carry an Antifraud signed document
manifest as supporting material using the same referencing mechanism. FHIR R4
`Invoice` has no standard attachment field. Preserve the original document
and proof when provided, with its source and version.
The health adapter can expose a permitted Antifraud billing record without
copying the clinical chart into the business index. The subsequent disclosure
grant controls which billing fields and exact file versions a recipient sees.

Use the applicable payer profile for `Claim` and `ExplanationOfBenefit`.
Where the exchange provides it, a `PaymentNotice` describes payment status and
`PaymentReconciliation` allocates payer payments to invoices or claims. Preserve
each as a distinct source record. A billing integration must prove the actual
EHR resource, scope and attachment behavior. This billing exchange is planned;
a passing clinical summary integration does not prove billing access.

[HL7 FHIR Invoice](https://hl7.org/fhir/R4/invoice.html) ·
[HL7 FHIR DocumentReference](https://hl7.org/fhir/R4/documentreference.html) ·
[HL7 FHIR Claim](https://hl7.org/fhir/R4/claim.html) ·
[HL7 FHIR ExplanationOfBenefit](https://hl7.org/fhir/R4/explanationofbenefit.html) ·
[HL7 FHIR PaymentNotice](https://hl7.org/fhir/R4/paymentnotice.html) ·
[HL7 FHIR PaymentReconciliation](https://hl7.org/fhir/R4/paymentreconciliation.html)

## Invoice originals from Personal

Open Documents, choose a PDF or XML invoice and select Add invoice. The
portal sends the bytes to its own protected intake route. The route
uses the existing document contract and the published Node SDK, with a
short-lived Gateway access token resolved from the individual portal
session. It reports the original reference only
after reading the exact bytes back through the same Gateway authority.
That confirms file integrity and does not imply issuer verification.
The same workspace lists authorized saved invoices and can download the
original through the private invoice index, including after a page reload.

The deployment configures `ANTIFRAUD_DOCUMENT_PORTAL_ORIGIN`,
`ANTIFRAUD_DOCUMENT_GATEWAY_ORIGIN` and
`ANTIFRAUD_DOCUMENT_SESSION_MODULE`. The module is a server-owned
absolute CommonJS path exporting `resolveDocumentSession(cookie)`.
For Firebase login, the same module exports `exchangeDocumentPortalSession(request)`.
The browser sends its freshly acquired Firebase ID token to the portal's
`POST /api/documents/session` with an Authorization bearer header. The
server verifies the login and current document assignment before issuing
a secure cookie scoped to that portal host. Gateway document requests
continue through the registered encrypted Communication SDK.
The module also exports `endDocumentPortalSession(request)` for same-origin
`POST /api/documents/session/end`. It revokes the exact browser session in
the protected registry before returning the expired cookie. The portal resets
its document panels after confirmation. It requires that confirmation before
exchanging another account's login for a new document session.
It verifies the opaque browser session and returns a Gateway access
token with the necessary register and own-read scope, or no session.
The deployed invoice route also requires `resolveInvoiceCommunication`.
The resolver must open the current session's enrolled custody and supply
sealed request and verified response operations through the shared SDK.
A deployment that supplies session resolution alone returns service unavailable.
This is a server-enforced authorization and transport control. The route
contract tests exercise server rejection of a session-only module. The
Chromium and Gateway HTTPS integration verifies registered encrypted POSTs,
including exact originals and rejection after the portal session is withdrawn.
These tests provide local evidence for the invoice boundary of
[OWASP ASVS 5.0 requirement 8.3.1](https://github.com/OWASP/ASVS/blob/v5.0.0/5.0/en/0x17-V8-Authorization.md).
The browser chooses neither the account nor an upstream destination.
Use HTTPS for the portal and Gateway in deployed environments. An
explicit loopback test flag is permitted in development.

The upload is bounded to 700 KiB to fit the Gateway's inline attachment
request profile. The workspace also lists the eligible provider connections from the
current server session. An authorized user selects a provider and enters
its invoice reference. The Gateway captures and indexes the exact
version and verifies it again on download. The session adapter may
return `documentProviders` entries containing a `reference` and
`label`. A browser choice does not grant provider access.

Additional approved classifications, verified issuer proof presentation
and production account enrollment remain separate acceptance steps.

From a saved invoice, Manage access lists the applicable accounting
connections from the current portal session and grants limited access to
that exact original. The owner can reopen the invoice to see and withdraw
its existing grants. The portal session adapter can expose
`documentRecipients` entries containing a trusted `reference` and
`label`. The Gateway checks the current installation and staff binding
before it allows a download. The portal chooses the permission duration
from 1 hour, 1 day or 7 days.


### Check an invoice issuer

Open Documents, choose View saved invoices and select Check issuer proof
on the saved PDF or XML. The portal asks the Gateway to check the issuer
signature and the exact originals in the signed invoice manifest. It shows
the issuer and the count of verified originals, including fulfillment
records. A delivery receipt can carry a separate signature from the
recipient. The local browser run used synthetic issuer enrollment and an
authenticated provider. A deployment needs a configured document source
with evidence and issuer trust before it can verify actual suppliers.


### Proof required by an accounting connector

An active invoice grant also allows the enrolled accounting connection to
request the proof status of that exact original. The local ERPNext pilot
checks the separately shared PDF and XML and requires both to verify
against the same issuer manifest before creating a draft. Withdrawal
blocks subsequent file reads and proof checks for that grant. The
portal's issuer check is also available to the index owner.


### Prepare an offline copy

Check the issuer proof in the private invoice index and choose Download
offline package when the Gateway offers it. Open the downloaded file in
the matching Antifraud Expo app. The app needs its approved issuer status
authority configured before going offline. The package contains the exact
invoice originals and should be stored as confidential invoice material.


### Review and approve an agreement

Open Documents and choose Find my agreements. The list shows the
agreements addressed to your active assignment and their signing status.
Open a ready agreement or enter an exact version received from the
approval workflow. Review the original and confirm **I reviewed this
version and approve signing it**. **Approve with wallet** sends the
reviewed intent to the wallet enrolled for this session. For ordered
signing, the next party's review becomes available after the preceding
proof has been recorded. The portal shows the number of signatures
recorded on that version.

The trusted document session can provide a server-side
`signReviewedAgreement` callback. It owns the wallet confirmation and
returns only a detached proof for the supplied payload and key. A
configured document session alone does not enable signing. Real wallet
connection and assignment provisioning require deployment evidence.


### Download an education booklet

Open Documents, choose Find my credentials and select the records you
want to include. Download selected credentials creates one private
package containing the exact originals and proof material for the
selected records. The session must be linked to the holder and have the
current education booklet permission. Withdrawal after listing prevents
a new download. Keep the package with the same care as the original
education records.
