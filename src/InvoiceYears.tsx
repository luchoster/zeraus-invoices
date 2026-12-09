import {useEffect, useMemo} from 'react'
import {useQuery} from '@sanity/sdk-react'

// Date an invoice is filed under. Invoices without an issued date fall back to
// their due date, then to when the document was created, so none are hidden.
export const INVOICE_YEAR_DATE = 'coalesce(invoice_date, invoice_due_date, _createdAt)'

interface InvoiceDates {
  date?: string
  dueDate?: string
}

interface Props {
  onChange: (years: number[]) => void
}

function yearOf(value: unknown): number | null {
  if (typeof value !== 'string' || !/^\d{4}-/.test(value)) return null
  return Number(value.slice(0, 4))
}

// Reports the years that appear in the current dataset's invoices. Renders nothing;
// it exists so the year selector, which lives outside <SanityApp>, can follow the data.
export default function InvoiceYears({onChange}: Props) {
  const {data} = useQuery<InvoiceDates[]>({
    query: `*[_type == "invoices"]{"date": ${INVOICE_YEAR_DATE}, "dueDate": invoice_due_date}`,
  })

  const years = useMemo(() => {
    const found = new Set<number>()
    data?.forEach((invoice) => {
      for (const value of [invoice.date, invoice.dueDate]) {
        const year = yearOf(value)
        if (year !== null) found.add(year)
      }
    })
    return [...found].sort((a, b) => a - b)
  }, [data])

  useEffect(() => {
    onChange(years)
  }, [years, onChange])

  return null
}
