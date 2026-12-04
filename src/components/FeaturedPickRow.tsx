import type { TitleItem } from '../data/profile'
import { ContentRow } from './ContentRow'

interface Props {
  title: string
  rowId: string
  items: TitleItem[]
  numbered?: boolean
  onOpen: (item: TitleItem) => void
}

/** Uniform Netflix slider row (same card size + arrows as ContentRow). */
export function FeaturedPickRow({ title, rowId, items, numbered, onOpen }: Props) {
  return (
    <ContentRow
      row={{
        id: rowId,
        title,
        numbered,
        items,
      }}
      onOpen={onOpen}
    />
  )
}
