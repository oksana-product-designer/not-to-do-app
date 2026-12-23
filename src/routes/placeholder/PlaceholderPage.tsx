import { PageHeader } from '../../components/PageHeader/PageHeader.tsx'

// Stands in for pages the header already links to, until their stories
// (B1, P1, L1) replace it.
export function PlaceholderPage({ title }: { title: string }) {
  return (
    <>
      <PageHeader title={title} />
      <p className="type-body" style={{ textAlign: 'center' }}>
        We’re still avoiding this page. It opens later.
      </p>
    </>
  )
}
