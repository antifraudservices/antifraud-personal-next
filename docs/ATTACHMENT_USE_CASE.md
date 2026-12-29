# Personal attachment use case

The authenticated-person prerequisite is defined in
[`BETA_FIREBASE_AUTH.md`](BETA_FIREBASE_AUTH.md). Google login authenticates the
person but grants no contact, attachment, disclosure, wallet or signing
authority.

The personal inbox presents Schema.org `DigitalDocument` and `MediaObject`
records. It never presents or serializes FHIR `DocumentReference`.

PDF, spreadsheet, Word, image, video and any other server-permitted media type
travels in DIDComm `attachments[]`, inline or by authorized reference plus
multihash. Delivery, read, acceptance and signature remain separate. Opening a
message does not grant attachment retrieval.

The existing controller-to-employee age-over predicate is requested through a
separate consent-bound presentation; it is not derived again here.

## Communication batches and clinical attachments

The browser calls its backend for frontend (BFF). Personal and Professional
reuse the same framework-independent handlers where the authorization and
operation match. A virtual BFF in tests can mount those handlers with test
session and transport adapters. The portal supplies its own trusted session
and permissions. Private index operations travel from the BFF or an
authorized client to the Gateway in an encrypted DIDComm message over HTTPS
POST. A browser download can use GET at the BFF boundary.

The Antifraud message body is a JSON:API primary document whose `data[]`
contains one or more Communications. A Communication can carry text and
reference a document, or reference an inner batch of index operations. In the
inner batch, a read can use the logical method `GET`. Schema.org
`DigitalDocument` and `MediaObject` identify the exact document and version.
The file or its authorized locator and digest sits in the same DIDComm
message's top-level `attachments[]`, outside the JSON:API body and covered by
encryption. Each Communication references its own attachments.

At an HL7 FHIR interoperability boundary, a shared server-side adapter maps
the Communication and attachment metadata and preserves the original file
bytes, media type, version and provenance. For example, an iCalendar
appointment file (`.ics`, `text/calendar`) is a DIDComm attachment in
Antifraud. In the SOS appointment profile, the clinical Communication carries
an inner FHIR Bundle containing an `Appointment` and a `DocumentReference`
that carries the same calendar file. Use HL7 FHIR on the clinical side and
keep the canonical Antifraud index Schema.org based. Import, download and
index updates each require the corresponding permission.

See the [Gateway transport and acceptance contract](https://github.com/antifraudservices/antifraud-gw-node-ts/blob/main/docs/DOCUMENT_PRODUCT_ACCEPTANCE.md#hl7-fhir-attachment-compatibility)
for the current implementation and outstanding acceptance.

Implementation and acceptance belong to
[GitHub issue #1](https://github.com/antifraudservices/antifraud-personal-next/issues/1).
