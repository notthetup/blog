export const title = 'Technology, Audio and other Geekery'
export const author = 'Chinmay'
export const avatar = 'img/chinpen.jpg'

export function formatDate(date: Date, short = false) {
  return date.toLocaleDateString('en-US', {
    timeZone: 'UTC',
    year: 'numeric',
    month: short ? 'short' : 'long',
    day: short ? undefined : 'numeric',
  })
}
