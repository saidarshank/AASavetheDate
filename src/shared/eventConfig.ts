export const eventConfig = {
  id: 'anjana-aravindh-2027',
  names: 'Anjana & Aravindh',
  date: '2027-05-19',
  holdMs: 3000,
  morphMs: 600,
  loaderMs: 3000,
  bowlRefreshMs: 300_000,
  portrait: '/assets/images/childhood-couple.png',
  monogram: '/assets/marks/aa-monogram.png',
  music: '/assets/audio/munbe-vaa-instrumental.m4a',
  parrot: '/assets/marks/parrot-lotus.svg',
  heartbeat: '/assets/marks/heartbeat.svg',
  pinkHearts: ['/assets/images/pink-heart-1.png', '/assets/images/pink-heart-2.png'],
  heartbeatStatic: '/assets/marks/heartbeat-static.svg',
  copy: {
    title: 'Save the Date',
    subtitle: 'For the Wedding of',
    beginning: 'The Beginning of',
    from: 'From',
    celebrate: 'Tap to Celebrate',
    celebrating: 'Keep Tapping',
    loading: 'A little love is on its way…',
    wishPrompt: 'We would like all your love',
    thanks: 'THANK YOU FOR YOUR WISHES',
    delivery: 'WE’LL TAKE THIS TO THEM',
  },
} as const;

export function displayDate(date: string) {
  const [year, month, day] = date.split('-');
  return `${day} . ${month} . ${year}`;
}

export function longDisplayDate(date: string) {
  const [year, month, day] = date.split('-');
  const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  return `${Number(day)} ${months[Number(month) - 1]} ${year}`;
}
