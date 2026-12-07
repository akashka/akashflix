import { buildTastePlan, emptyTaste } from './engine'

const opened = buildTastePlan({
  ...emptyTaste,
  opens: [{ titleId: 'nextjs', at: 1 }],
  last: { kind: 'open', titleId: 'nextjs', at: 1 },
})

const liked = buildTastePlan({
  ...emptyTaste,
  opens: [{ titleId: 'lms', at: 1 }],
  likes: ['lms'],
  last: { kind: 'like', titleId: 'lms', at: 2 },
})

console.log(
  JSON.stringify(
    {
      opened: {
        lead: opened.lead?.label,
        banner: opened.copy?.banner,
        because: opened.because.map((row) => ({ title: row.title, ids: row.itemIds })),
        picks: opened.copy?.topPicksTitle,
      },
      liked: {
        lead: liked.lead?.label,
        banner: liked.copy?.banner,
        because: liked.because.map((row) => row.title),
      },
    },
    null,
    2,
  ),
)
