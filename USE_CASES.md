# Antifraud Personal use cases

Antifraud Personal is the white-label workspace in which an individual controls
documents and disclosures in their Global Unified Data Index (GUDI). The first
external integration pilots are scoped to Canada and the United States. See
[Personal integration status and sandbox access](docs/EXTERNAL_INTEGRATIONS.md).

| ID | Use case | Target outcome | Status |
| --- | --- | --- | --- |
| AFE-01 | Link a new personal invoice | The authenticated individual links a received invoice and its document version to their own index and can retrieve it through the normal portal. | Planned |
| AFE-02 | Share selected invoices with an accountant | The individual authorizes a registered application, an exact accounting firm and the permitted employee or role to see selected invoices or a bounded set. They can grant metadata or file access separately. | Planned |
| AFE-03 | Read the new invoice from external software | The external application discovers the newly linked invoice inside the grant and reads the permitted fields or retrieves the exact PDF. The individual can see the access result. | Planned |
| AFE-04 | Change or withdraw access | The individual can narrow, expire or revoke the grant. An existing external connection cannot use the old grant for new reads or downloads. | Planned |
| AFE-05 | Bring a document from a connected business application | Where the account holder has authorized the provider and can access the invoice, the integration links the source reference and file to the personal index and preserves provenance and retry behavior. | Planned, provider dependent |
| AFE-06 | Receive a breeder or veterinary invoice | A professional sends the commercial invoice through Antifraud. The individual reviews it and any separately shared evidence. Where appropriate, CH Personal with the PetChain configuration provides the authorized animal health view. | Planned |
| AFE-07 | Receive healthcare billing from an electronic health record | The person authorizes the health source to deliver or download a supported invoice. The health adapter resolves the FHIR references, preserves available originals and links the permitted billing record to the personal index. External readers need an independent disclosure grant. | Planned, health adapter dependent |
| AFE-08 | File or link an original in an approved section | Keep the uploaded original or a governed source reference, the exact version and the issuer evidence. Verify data stays in its permitted section. | Planned |
| AFE-09 | Receive and review a delivery or service acceptance | Review the goods received or service completed before acknowledging receipt. Keep copies of the acceptance record and any related invoice. | Planned |
| AFE-10 | Sign a document version as an individual | Approve the exact contract version and add a separate proof without changing the file or replacing another signer's proof. | Planned |
| AFE-11 | Verify an invoice, agreement or education credential offline | Reopen the saved original or import a local file, scan the proof annex and verify the version and issuer against the available trust snapshot. | Planned on mobile, proof lab exists |

## Acceptance and authority

The individual can collect invoices, contracts, insurer correspondence and
official notices in their own index. Documents may be uploaded or imported
through a separately authorized source. Share with the verified firm and its
approved employees or service, with a bounded rule for new invoices when the
individual chooses to enable recurring access. The recipient's access is
evaluated by the source gateway. The firm can consume the permitted documents
in its own program without a separate index of its own, once its identity,
authority and client installation have been verified.

1. Link a fresh synthetic invoice and read it back through the Personal portal,
   backend for frontend, high-level SDK and authoritative gateway.
2. Approve an exact recipient and permitted actions. From a real external test
   client, verify that the accountant sees the new metadata while a
   metadata-only grant denies the PDF.
3. With the file grant, retrieve the exact original version. Repeat as an
   unauthorized employee, another firm and an actor targeting an unrelated
   index. Each read must be denied.
4. Revoke the grant and repeat with the existing external connection.
   New list, read and download operations must respect the updated authority.

The profile resolves a person through trusted authentication and the index
provider. The portal handles the person's intent. External relying-party and
employee behavior belong to the separate external application and Professional
workflows. Confidential files follow the
[Antifraud business attachment use case](docs/ATTACHMENT_USE_CASE.md).

## File an original in a private document section

In Documents, choose Find my document sections and open a section available
to the current session. Pick an allowed document type, enter a stable
reference, then upload the file or select an approved provider and enter its
file reference. Open the section again to download the exact version. A
changed provider file and a withdrawn assignment cannot supply the original.

The shared DocumentSectionPanel uses the same-origin section route and
Antifraud Gateway SDK in both portals. Authorized section classifications
come from the Gateway. The local browser exercise uses a synthetic agreement
section and signed fixture sessions with encrypted Firestore storage. The
approved production taxonomy, live enrollment and network acceptance remain
release gates.

## Confirm a delivery or service

In Documents, an authorized supplier can request acceptance using its
approved order reference. The recipient finds the request in the acceptance
inbox, downloads the exact original and confirms acceptance with the
enrolled wallet. The Gateway stores the acceptance for that version, which
a later invoice can reference.
