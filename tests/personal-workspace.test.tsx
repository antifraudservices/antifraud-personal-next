// Flow contract: Education booklet export submits only the credentials selected in the current session.  the white-label Personal portal retains the Connect Health personal information architecture, replaces Emergency with Trust, keeps Marketplace as public organization and offering discovery, and never simulates an authoritative verification result. Education annex requests preserve the selected paper size and exact credentials.
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { PersonalWorkspace } from '../src/components/PersonalWorkspace'

const environment = {active: 'demo' as const, testNetworkEnabled: false, productionEnabled: false}
const profile = {id: 'education', brandName: 'Example Education', contextLabel: 'Personal workspace', sector: 'education' as const, sectorLabel: 'Education', accentColor: '#08727a'}
afterEach(() => { cleanup(); vi.unstubAllGlobals(); window.localStorage.clear(); document.documentElement.removeAttribute('data-theme'); document.documentElement.classList.remove('light', 'dark') })

describe('PersonalWorkspace', () => {
  it('renders the complete neutral personal navigation with Trust instead of Emergency', () => {
    render(<PersonalWorkspace environment={environment} profile={profile}/>)
    for (const label of ['Cards', 'Trust', 'Marketplace', 'Learn', 'Identity', 'Documents', 'Services', 'Communications', 'Contacts & permissions', 'Devices & mobility']) {
      expect(screen.getByRole('button', {name: label})).toBeVisible()
    }
    expect(screen.queryByRole('button', {name: /emergency/i})).not.toBeInTheDocument()
    expect(screen.getByText('Example Education')).toBeVisible()
  })

  it('opens Trust and separates provider verification from Marketplace discovery', () => {
    render(<PersonalWorkspace environment={environment} profile={profile}/>)
    fireEvent.click(screen.getByRole('button', {name: 'Trust'}))
    expect(screen.getByRole('heading', {name: 'Trust'})).toBeVisible()
    expect(screen.getByRole('button', {name: 'Verify an employee email'})).toBeEnabled()
    fireEvent.click(screen.getByRole('button', {name: 'Marketplace'}))
    expect(screen.getByRole('heading', {name: 'Marketplace'})).toBeVisible()
    expect(screen.getByText(/verified organizations, their public Services and Products/i)).toBeVisible()
  })

  it('uses the Connect Health account header and switches to dark mode', () => {
    render(<PersonalWorkspace environment={environment} profile={profile}/>)
    fireEvent.click(screen.getByRole('button', {name: 'Account and preferences'}))
    expect(screen.getByText('Appearance')).toBeVisible()
    fireEvent.click(screen.getByRole('button', {name: 'Dark'}))
    expect(document.documentElement).toHaveAttribute('data-theme', 'dark')
    expect(window.localStorage.getItem('antifraud-personal.theme')).toBe('dark')
  })

  it('submits an invoice from Documents and shows only an authorized receipt', async () => {
    const fetch = vi.fn().mockResolvedValue(Response.json({artifactId: 'fixture-original', fileSize: 15}, {status: 201}))
    vi.stubGlobal('fetch', fetch)
    render(<PersonalWorkspace environment={environment} profile={profile} />)
    fireEvent.click(screen.getByRole('button', {name: 'Documents'}))
    const file = new File(['%PDF-1.4'], 'synthetic.pdf', {type: 'application/pdf'})
    fireEvent.change(screen.getByLabelText('Invoice file'), {target: {files: [file]}})
    fireEvent.click(screen.getByRole('button', {name: 'Add invoice'}))
    expect(await screen.findByText('Original saved. File integrity verified.')).toBeVisible()
    expect(fetch).toHaveBeenCalledWith('/api/documents/intake', {
      method: 'POST', headers: {'content-type': 'application/pdf'}, body: file,
    })
    fetch.mockResolvedValueOnce(Response.json({entries: [{artifactId: 'fixture-original', mediaType: 'application/pdf', origin: 'uploaded'}]}))
    fireEvent.click(screen.getByRole('button', {name: 'View saved invoices'}))
    expect(await screen.findByRole('link', {name: 'Download PDF invoice'})).toHaveAttribute(
      'href', '/api/documents/intake?artifactId=fixture-original',
    )
  })

  it('shows session provider choices and submits only an opaque linked invoice reference', async () => {
    const fetch = vi.fn().mockResolvedValueOnce(Response.json({
      providers: [{reference: 'connection:billing', label: 'Billing portal'}],
    })).mockResolvedValueOnce(Response.json({entry: {artifactId: 'linked-original'}}, {status: 201}))
    vi.stubGlobal('fetch', fetch)
    render(<PersonalWorkspace environment={environment} profile={profile} />)
    fireEvent.click(screen.getByRole('button', {name: 'Documents'}))
    fireEvent.click(screen.getByRole('button', {name: 'Link a provider invoice'}))
    const choices = await screen.findByLabelText('Provider connection')
    fireEvent.change(choices, {target: {value: 'connection:billing'}})
    fireEvent.change(screen.getByLabelText('Provider invoice reference'), {target: {value: 'invoice:014'}})
    fireEvent.click(screen.getByRole('button', {name: 'Save linked invoice'}))
    expect(await screen.findByText('Provider invoice saved.')).toBeVisible()
    expect(JSON.parse(fetch.mock.calls[1][1].body)).toEqual({providerReference: 'connection:billing', documentReference: 'invoice:014'})
  })

  it('shares one saved invoice and withdraws the same indexed disclosure', async () => {
    const artifactId = 'invoice-original'
    const disclosure = {id: 'grant-1', artifactId, expiresAt: 1800000000000, recipientLabel: 'Accounting firm'}
    let granted = false
    const fetch = vi.fn(async (url: string, options?: RequestInit) => {
      if (url.endsWith('?accountants=1')) return Response.json({recipients: [{reference: 'connection:firm', label: 'Accounting firm'}]})
      if (url.endsWith('?shareFor=' + artifactId)) return Response.json({entries: granted ? [disclosure] : []})
      if (options?.method === 'POST') {
        const command = JSON.parse(String(options.body))
        if (command.action === 'share') {
          expect(command).toEqual({action: 'share', artifactId, recipientReference: 'connection:firm', durationHours: 24})
          granted = true
          return Response.json({disclosure}, {status: 201})
        }
        expect(command).toEqual({action: 'revoke', artifactId, disclosureId: disclosure.id})
        granted = false
        return new Response(null, {status: 204})
      }
      return Response.json({entries: [{artifactId, origin: 'uploaded', mediaType: 'application/pdf'}]})
    })
    vi.stubGlobal('fetch', fetch)
    render(<PersonalWorkspace environment={environment} profile={profile} />)
    fireEvent.click(screen.getByRole('button', {name: 'Documents'}))
    fireEvent.click(screen.getByRole('button', {name: 'View saved invoices'}))
    fireEvent.click(await screen.findByRole('button', {name: 'Manage access'}))
    expect(await screen.findByLabelText('Accounting connection')).toBeVisible()
    fireEvent.click(screen.getByRole('button', {name: 'Share invoice'}))
    expect(await screen.findByText('Invoice shared.')).toBeVisible()
    fireEvent.click(await screen.findByRole('button', {name: 'Withdraw access'}))
    expect(await screen.findByText('Access withdrawn.')).toBeVisible()
  })

  it('shows an issuer proof only from the scoped Gateway check', async () => {
    const artifactId = 'invoice-original'
    vi.stubGlobal('fetch', vi.fn()
      .mockResolvedValueOnce(Response.json({entries: [{artifactId, origin: 'uploaded', mediaType: 'application/pdf'}]}))
      .mockResolvedValueOnce(Response.json({status: 'verified', artifactId, issuerReference: 'org:synthetic-supplier',
        invoiceReference: 'inv:014', verifiedOriginals: 4, fulfillmentOriginals: 2, offlineExportAvailable: true})))
    render(<PersonalWorkspace environment={environment} profile={profile} />)
    fireEvent.click(screen.getByRole('button', {name: 'Documents'}))
    fireEvent.click(screen.getByRole('button', {name: 'View saved invoices'}))
    fireEvent.click(await screen.findByRole('button', {name: 'Check issuer proof'}))
    expect(await screen.findByText('Issuer signature verified.')).toBeVisible()
    expect(screen.getByText('org:synthetic-supplier')).toBeVisible()
    expect(screen.getByText('2 fulfillment originals')).toBeVisible()
    expect(screen.getByRole('link', {name: 'Download offline package'})).toHaveAttribute('href', '/api/documents/intake?offlineFor=' + artifactId)
    expect(screen.queryByText('Delivery accepted')).not.toBeInTheDocument()
  })
  it('reviews an exact agreement and requests a wallet approval only after confirmation', async () => {
    const manifestVersion = 'zKYrhPPujAvZQUuttP6nRTMWZEfcWhgPSbZ1cw5K9t1SyDskzcM4B5qB9t1SyDskzcM4B'
    const reviewBinding = 'b'.repeat(64)
    const endpoint = '/api/documents/agreements'
    const send = vi.fn()
      .mockResolvedValueOnce(Response.json({manifestVersion, documentContentId: manifestVersion,
        signing: 'ordered', walletAvailable: true, reviewBinding}))
      .mockResolvedValueOnce(Response.json({manifestVersion, status: 'complete', signedCount: 2, requiredCount: 2}))
    vi.stubGlobal('fetch', send)
    render(<PersonalWorkspace environment={environment} profile={profile}/>)
    fireEvent.click(screen.getByRole('button', {name: 'Documents'}))
    fireEvent.change(screen.getByRole('textbox', {name: 'Agreement version'}), {target: {value: manifestVersion}})
    fireEvent.click(screen.getByRole('button', {name: 'Review agreement'}))
    expect(await screen.findByRole('link', {name: 'Download exact original'})).toHaveAttribute('href',
      endpoint + '?version=' + manifestVersion + '&original=1')
    expect(screen.getByRole('button', {name: 'Approve with wallet'})).toBeDisabled()
    expect(send).toHaveBeenCalledTimes(1)
    fireEvent.click(screen.getByRole('checkbox', {name: 'I reviewed this version and approve signing it.'}))
    fireEvent.click(screen.getByRole('button', {name: 'Approve with wallet'}))
    expect(await screen.findByText('Agreement fully signed.')).toBeVisible()
    expect(send).toHaveBeenLastCalledWith(endpoint, expect.objectContaining({
      method: 'POST', body: JSON.stringify({manifestVersion, reviewBinding}),
    }))
  })

  it('selects only the requested education credential before downloading the booklet', async () => {
    const endpoint = '/api/documents/education-booklets'
    const first = 'synthetic-course'
    const second = 'synthetic-degree'
    const send = vi.fn()
      .mockResolvedValueOnce(Response.json({entries: [
        {credentialVersion: first, qualificationReference: 'qualification:course', type: 'training', label: 'Animal care training'},
        {credentialVersion: second, qualificationReference: 'qualification:degree', type: 'degree', label: 'Farm operations certificate'},
      ]}))
      .mockResolvedValueOnce(new Response(null, {status: 403}))
      .mockResolvedValueOnce(new Response(null, {status: 403}))
      .mockResolvedValueOnce(new Response(null, {status: 403}))
    vi.stubGlobal('fetch', send)
    render(<PersonalWorkspace environment={environment} profile={profile}/>)
    fireEvent.click(screen.getByRole('button', {name: 'Documents'}))
    fireEvent.click(screen.getByRole('button', {name: 'Find my credentials'}))
    const download = screen.getByRole('button', {name: 'Download selected credentials'})
    const course = await screen.findByRole('checkbox', {name: 'Animal care training'})
    expect(download).toBeDisabled()
    fireEvent.click(course)
    expect(screen.getByRole('checkbox', {name: 'Farm operations certificate'})).not.toBeChecked()
    fireEvent.click(download)
    expect(await screen.findByText('The selected credentials could not be downloaded.')).toBeVisible()
    expect(send).toHaveBeenLastCalledWith(endpoint, expect.objectContaining({
      method: 'POST', body: JSON.stringify({credentialVersions: [first]}),
    }))
    for (const [paperLabel, query] of [['A4', '?format=proof-annex'], ['US Letter', '?format=proof-annex&paper=letter']]) {
      fireEvent.click(screen.getByRole('button', {name: 'Download printable signature annex (' + paperLabel + ' PDF)'}))
      expect(await screen.findByText('The printable annex could not be downloaded.')).toBeVisible()
      expect(send).toHaveBeenLastCalledWith(endpoint + query, expect.objectContaining({
        method: 'POST', body: JSON.stringify({credentialVersions: [first]}),
      }))
    }
  })

})
